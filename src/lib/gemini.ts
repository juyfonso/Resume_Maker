import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { ResumeContent } from "../types/resume";

const apiKey = process.env.GEMINI_API_KEY;

// Lazy initialize to avoid throwing errors during build time if API key is not present
let aiInstance: GoogleGenAI | null = null;

function getAiClient() {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined. Please set it in your .env file.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

// 1. ATS MATCH REPORT SCHEMA & FUNCTION
export const AtsReportSchema = z.object({
  score: z.number().min(0).max(100),
  matchingKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  redFlags: z.array(z.string()),
  structuralWarnings: z.array(z.string()),
  bulletPointSuggestions: z.array(z.object({
    originalText: z.string(),
    suggestedText: z.string(),
    reason: z.string(),
  })),
});

export type AtsReport = z.infer<typeof AtsReportSchema>;

export async function analyzeAtsMatch(resume: ResumeContent, jobDescription: string): Promise<AtsReport> {
  const client = getAiClient();
  const resumeStr = JSON.stringify(resume, null, 2);

  const prompt = `
    You are an expert applicant tracking system (ATS) parser and recruiter auditor.
    Your task is to analyze the candidate's resume against the target job description and provide a structured audit report.
    
    Candidate Resume Data:
    ${resumeStr}
    
    Target Job Description:
    ${jobDescription}
    
    Perform the following analysis:
    1. Score: Rate the match from 0 to 100 based on keyword overlap, experience alignment, and role fit.
    2. Matching Keywords: Identify critical terms, technologies, and skills present in both the resume and JD.
    3. Missing Keywords: Identify high-priority skills, tools, or certifications requested in the JD but missing from the resume.
    4. Red Flags: Highlight weaknesses like lack of impact metrics, formatting inconsistencies, or lack of details for key experiences.
    5. Structural Warnings: Warn about elements that might complicate ATS parsing (e.g. if their contact links are malformed, or if they have overly artistic descriptors).
    6. Bullet Point Suggestions: Identify weak bullet points in the resume's Work Experience or Projects that are highly relevant to the JD, and suggest revised versions following the STAR method (Action + Context + Quantifiable Result).
  `;

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: AtsReportSchema.toJSONSchema(),
      temperature: 0.2,
    },
  });

  if (!response.text) {
    throw new Error("Failed to get response from Gemini API");
  }

  return JSON.parse(response.text) as AtsReport;
}

// 2. BULLET POINT IMPROVER SCHEMA & FUNCTION
export const BulletImprovementSchema = z.object({
  improvedText: z.string(),
  explanation: z.string(),
  actionVerbsUsed: z.array(z.string()),
  metricsSuggested: z.array(z.string()),
});

export type BulletImprovement = z.infer<typeof BulletImprovementSchema>;

export async function improveBulletPoint(bulletText: string, context?: string): Promise<BulletImprovement> {
  const client = getAiClient();

  const prompt = `
    You are an expert resume writer. Improve the following resume bullet point using the STAR (Situation, Task, Action, Result) methodology.
    Make it punchy, start it with a strong action verb, and suggest realistic metrics/quantifiable placeholders if not provided.
    
    CRITICAL ACTION VERB GUIDELINES:
    - Avoid repetitive and generic action verbs like "Developed", "Created", "Led", "Assisted", "Responsible for", or "Managed" unless there is absolutely no better alternative.
    - Instead, choose a highly specific, varied, and context-appropriate action verb based on the description:
      * For coding/building: "Architected", "Engineered", "Designed", "Orchestrated", "Formulated", "Pioneered", "Spearheaded", "Programmed", "Configured".
      * For optimization/performance: "Optimized", "Streamlined", "Accelerated", "Revamped", "Restructured", "Enhanced", "Overhauled", "Maximised", "Minimized".
      * For operations/collaboration: "Coordinated", "Mentored", "Facilitated", "Partnered", "Synergized", "Cultivated", "Fostered".
      * For analysis/research: "Audited", "Evaluated", "Forecasted", "Investigated", "Extracted", "Analyzed", "Synthesized", "Quantified".
    - Align the chosen action verb precisely with the domain and depth of the task described in the original bullet.

    Original Bullet Point:
    "${bulletText}"
    
    ${context ? `Target Job Context/Keywords:\n"${context}"` : ""}
    
    Formulate:
    1. Improved Text: The revised bullet point containing a strong, precise action verb, clear context, and a result.
    2. Explanation: Explain why the changes were made.
    3. Action Verbs Used: List the specific power verbs used.
    4. Metrics Suggested: List suggestions of what metrics the user could insert (e.g. "% response time", "$ budget", "# of clients").
  `;

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: BulletImprovementSchema.toJSONSchema(),
      temperature: 0.3,
    },
  });

  if (!response.text) {
    throw new Error("Failed to get response from Gemini API");
  }

  return JSON.parse(response.text) as BulletImprovement;
}

// 3. COVER LETTER GENERATOR
export const CoverLetterSchema = z.object({
  subject: z.string().optional(),
  salutation: z.string(),
  body: z.array(z.string()), // paragraphs
  signOff: z.string(),
});

export type CoverLetterReport = z.infer<typeof CoverLetterSchema>;

export async function generateCoverLetter(resume: ResumeContent, jobDescription: string): Promise<CoverLetterReport> {
  const client = getAiClient();
  const resumeStr = JSON.stringify(resume, null, 2);

  const prompt = `
    You are an expert career coach. Write a tailored, persuasive cover letter matching the candidate's resume and targeting the job description.
    Keep the tone professional, sincere, and modern. Focus on aligning the candidate's achievements with the company's requirements.
    
    Candidate Resume:
    ${resumeStr}
    
    Target Job Description:
    ${jobDescription}
    
    Format the output as a JSON object with:
    - subject: Professional subject line (if email format).
    - salutation: Greeting (e.g., "Dear Hiring Team at [Company Name],").
    - body: An array of paragraphs (usually 3 to 4 paragraphs: intro hook, core value match, specific achievement highlighting, and call-to-action closing).
    - signOff: Closing sign off (e.g., "Sincerely,\n[Name]").
  `;

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: CoverLetterSchema.toJSONSchema(),
      temperature: 0.5,
    },
  });

  if (!response.text) {
    throw new Error("Failed to get response from Gemini API");
  }

  return JSON.parse(response.text) as CoverLetterReport;
}

// 4. INTERVIEW PREP SCHEMA & FUNCTION
export const InterviewPrepSchema = z.object({
  questions: z.array(z.object({
    id: z.string(),
    question: z.string(),
    type: z.enum(["BEHAVIORAL", "TECHNICAL"]),
    expectedPoints: z.array(z.string()), // points to mention in candidate's answer
    sampleAnswer: z.string(), // a strong sample answer based on candidate experience
  })),
});

export type InterviewPrepReport = z.infer<typeof InterviewPrepSchema>;

export async function generateInterviewPrep(resume: ResumeContent, jobDescription: string): Promise<InterviewPrepReport> {
  const client = getAiClient();
  const resumeStr = JSON.stringify(resume, null, 2);

  const prompt = `
    You are an expert interviewer and technical recruiter.
    Analyze the candidate's resume and target job description to generate 5 high-impact interview questions (mix of technical and behavioral).
    
    Candidate Resume:
    ${resumeStr}
    
    Target Job Description:
    ${jobDescription}
    
    For each question, provide:
    1. A unique ID (e.g., "q-1", "q-2").
    2. The interview question.
    3. Type: Either BEHAVIORAL or TECHNICAL.
    4. Expected Points: Critical milestones, technologies, or achievements from the candidate's background they should mention.
    5. Sample Answer: A sample high-grade response tailored to the candidate's experience.
  `;

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: InterviewPrepSchema.toJSONSchema(),
      temperature: 0.5,
    },
  });

  if (!response.text) {
    throw new Error("Failed to get response from Gemini API");
  }

  return JSON.parse(response.text) as InterviewPrepReport;
}

// 5. OUTREACH GENERATOR SCHEMA & FUNCTION
export const OutreachSchema = z.object({
  subject: z.string().optional(),
  message: z.string(),
});

export type OutreachReport = z.infer<typeof OutreachSchema>;

export async function generateOutreach(
  resume: ResumeContent,
  type: "COLD_EMAIL" | "LINKEDIN_MESSAGE",
  jobContext?: string
): Promise<OutreachReport> {
  const client = getAiClient();
  const name = resume.personalInfo.fullName;

  const prompt = `
    You are a networking expert. Write a highly tailored cold outreach message from the candidate to a recruiter or hiring manager.
    Keep it concise, professional, and focusing on a mutual connection or the candidate's unique value proposition.
    
    Candidate Name: ${name}
    Outreach Channel: ${type} (Make it short and sweet if LinkedIn, standard length if Email)
    ${jobContext ? `Target Role/Company Context:\n"${jobContext}"` : ""}
    
    Format the output as a JSON object with:
    - subject: Subject line (only if type is COLD_EMAIL, leave blank if LINKEDIN_MESSAGE).
    - message: The body text of the outreach template.
  `;

  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: OutreachSchema.toJSONSchema(),
      temperature: 0.6,
    },
  });

  if (!response.text) {
    throw new Error("Failed to get response from Gemini API");
  }

  return JSON.parse(response.text) as OutreachReport;
}
