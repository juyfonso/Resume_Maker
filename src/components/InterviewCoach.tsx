"use client";

import React, { useState } from "react";
import { 
  Sparkles, 
  BookOpen, 
  GraduationCap, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  RefreshCw,
  MessageSquareCode
} from "lucide-react";
import { ResumeData, JobApplicationData } from "../types/resume";
import { InterviewPrepReport } from "../lib/gemini";

interface InterviewCoachProps {
  resumes: ResumeData[];
  applications: JobApplicationData[];
}

export const InterviewCoach: React.FC<InterviewCoachProps> = ({ 
  resumes, 
  applications 
}) => {
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedAppId, setSelectedAppId] = useState("");
  const [customJd, setCustomJd] = useState("");
  
  // Active session state
  const [sessionActive, setSessionActive] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questions, setQuestions] = useState<InterviewPrepReport["questions"]>([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);

  // User answers & AI evaluations
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, {
    grade: "EXCELLENT" | "STRONG" | "NEEDS_IMPROVEMENT";
    strengths: string[];
    gaps: string[];
    improvements: string;
    score: number;
  } | null>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);

  // Auto-fill JD when application is selected
  const handleAppChange = (appId: string) => {
    setSelectedAppId(appId);
    const app = applications.find(a => a.id === appId);
    if (app) {
      setCustomJd(app.notes || `Target Role: ${app.title} at ${app.company}`);
      if (app.resumeId) {
        setSelectedResumeId(app.resumeId);
      }
    } else {
      setCustomJd("");
    }
  };

  const handleStartSession = async () => {
    if (!selectedResumeId) {
      alert("Please select a resume profile.");
      return;
    }
    if (!customJd.trim()) {
      alert("Please enter or select a job description context.");
      return;
    }

    setLoadingQuestions(true);
    setQuestions([]);
    setActiveQuestionIdx(0);
    setUserAnswers({});
    setFeedbacks({});
    
    const resume = resumes.find(r => r.id === selectedResumeId);
    if (!resume) return;

    try {
      const res = await fetch("/api/ai/interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resume.content,
          jobDescription: customJd
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as InterviewPrepReport;
        setQuestions(data.questions);
        setSessionActive(true);
      } else {
        alert("Failed to compile questions. Check console/logs.");
      }
    } catch (err) {
      console.error(err);
      alert("Error contacting Gemini API.");
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleEvaluateAnswer = async (qId: string, questionText: string, expectedPoints: string[]) => {
    const answer = userAnswers[qId] || "";
    if (!answer.trim()) {
      alert("Please type an answer draft before submitting.");
      return;
    }

    setEvaluatingId(qId);
    try {
      const resume = resumes.find(r => r.id === selectedResumeId);
      
      const evalPrompt = `
        You are an expert interviewer. Evaluate the candidate's answer for the following question.
        
        Question: "${questionText}"
        Expected points to cover: ${JSON.stringify(expectedPoints)}
        Candidate Profile Resume: ${JSON.stringify(resume?.content || "")}
        Candidate's Answer: "${answer}"
        
        Analyze structural strengths and weaknesses, highlight missing facts (especially relative to their resume achievements), and provide:
        1. score: Rating from 0 to 100.
        2. grade: Either "EXCELLENT" (covers everything with strong metrics), "STRONG" (covers concepts but could add metrics), or "NEEDS_IMPROVEMENT" (generic, short, or fails to address points).
        3. strengths: Array of 2-3 specific elements they did well.
        4. gaps: Array of 2-3 details, facts, or STAR steps they missed.
        5. improvements: Clear, actionable advice on how to improve.
      `;

      // Call dynamic endpoint for evaluation (we can utilize the general Gemini endpoint directly via route or a mock prompt helper)
      // For a clean backend, we can write an evaluation endpoint or use a smart fetch to standard api if we configure it.
      // Wait! Let's write an evaluation endpoint in the backend, or we can build a generic AI prompt utility.
      // Actually, let's hit a new api endpoint /api/ai/evaluate-answer. Let's make sure it exists! I will write it next.
      const res = await fetch("/api/ai/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: evalPrompt }),
      });

      if (res.ok) {
        const report = await res.json();
        setFeedbacks(prev => ({ ...prev, [qId]: report }));
      } else {
        alert("Failed to evaluate answer.");
      }
    } catch (err) {
      console.error(err);
      alert("Error evaluating response.");
    } finally {
      setEvaluatingId(null);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* HEADER BAR */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Interview Coach</h1>
        <p className="text-muted-foreground text-sm">Practice mock interviews with tailored questions and live feedback.</p>
      </div>

      {!sessionActive ? (
        /* SETUP MODE */
        <div className="max-w-2xl mx-auto w-full rounded-lg border border-border bg-card p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <GraduationCap className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Configure Practice Session</h3>
          </div>

          <div className="space-y-4">
            {/* Pick application to pre-fill */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Job Application (Optional)</label>
              <select
                value={selectedAppId}
                onChange={(e) => handleAppChange(e.target.value)}
                className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
              >
                <option value="">-- Manual Entry --</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>{app.title} at {app.company}</option>
                ))}
              </select>
            </div>

            {/* Select Resume */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Resume Profile *</label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                required
              >
                <option value="">-- Choose Resume --</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>

            {/* Paste JD */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Job Description or Role Requirements Context *</label>
              <textarea
                rows={6}
                value={customJd}
                onChange={(e) => setCustomJd(e.target.value)}
                placeholder="Paste key duties, technical stack criteria, or role context here to generate aligned questions..."
                className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none resize-none leading-relaxed"
                required
              />
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartSession}
              disabled={loadingQuestions || !selectedResumeId || !customJd.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow hover:opacity-90 transition-all disabled:opacity-50"
            >
              {loadingQuestions ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Profile & Compiling Questions...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Aligned Questions
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* INTERACTIVE SESSION PLAYGROUND */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden min-h-0">
          
          {/* QUESTIONS SIDE-NAV (1/3 Width) */}
          <div className="flex flex-col rounded-lg border border-border bg-card overflow-hidden shrink-0 lg:h-full">
            <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Question Stepper</span>
              <button
                onClick={() => setSessionActive(false)}
                className="text-xs font-semibold text-primary hover:opacity-85"
              >
                Reset Setup
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setActiveQuestionIdx(idx)}
                  className={`w-full text-left rounded-lg border p-4 transition-all flex items-start gap-3 ${
                    activeQuestionIdx === idx
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border hover:border-muted-foreground/30 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold border shrink-0 mt-0.5 ${
                    activeQuestionIdx === idx
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/40"
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[9px] uppercase font-bold tracking-wider opacity-80">{q.type}</span>
                      {feedbacks[q.id] && (
                        <span className={`text-[9px] uppercase font-extrabold px-1 rounded ${
                          feedbacks[q.id]?.grade === "EXCELLENT" ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20" :
                          feedbacks[q.id]?.grade === "STRONG" ? "text-blue-600 bg-blue-50 dark:bg-blue-950/20" :
                          "text-amber-600 bg-amber-50 dark:bg-amber-950/20"
                        }`}>
                          {feedbacks[q.id]?.grade}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold leading-snug line-clamp-2">{q.question}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ACTIVE QUESTION PANEL (2/3 Width) */}
          <div className="lg:col-span-2 flex flex-col rounded-lg border border-border bg-card overflow-hidden lg:h-full">
            {questions[activeQuestionIdx] && (() => {
              const activeQ = questions[activeQuestionIdx];
              const feedback = feedbacks[activeQ.id];
              return (
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Top Q descriptor */}
                  <div className="p-5 border-b border-border bg-muted/10 shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary">{activeQ.type} Question</span>
                    <h3 className="text-base font-bold leading-snug text-foreground mt-1">{activeQ.question}</h3>
                  </div>

                  {/* Playground Workspace */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Expected guide cards */}
                    <div className="rounded border border-border bg-card p-4 space-y-1.5">
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Recommended points to cover:</span>
                      <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
                        {activeQ.expectedPoints.map((pt, pIdx) => (
                          <li key={pIdx}>{pt}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Answer area */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Your Answer Draft</label>
                      <textarea
                        rows={6}
                        value={userAnswers[activeQ.id] || ""}
                        onChange={(e) => setUserAnswers(prev => ({ ...prev, [activeQ.id]: e.target.value }))}
                        placeholder="Structure your answer using STAR: state the Situation/Task, describe the Action you took (mentioning details from your resume), and quantify the Result..."
                        className="w-full rounded border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none resize-y leading-relaxed"
                      />
                    </div>

                    {/* Evaluation Feedback block */}
                    {feedback && (
                      <div className="rounded-lg border border-border bg-card p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-border pb-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">AI Evaluation Audit</span>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                              feedback.grade === "EXCELLENT" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400" :
                              feedback.grade === "STRONG" ? "bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-300" :
                              "bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                            }`}>
                              {feedback.grade}
                            </span>
                            <span className="text-sm font-extrabold">{feedback.score}/100</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          {/* Strengths */}
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-500">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Key Strengths</span>
                            </div>
                            <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                              {feedback.strengths.map((s, sIdx) => (
                                <li key={sIdx}>{s}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Gaps */}
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-500">
                              <AlertTriangle className="h-4 w-4" />
                              <span>Missing Gaps</span>
                            </div>
                            <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                              {feedback.gaps.map((g, gIdx) => (
                                <li key={gIdx}>{g}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Improvements */}
                        <div className="space-y-1 text-xs border-t border-border pt-3">
                          <span className="font-bold text-muted-foreground uppercase text-[9px] block">Suggested Improvements</span>
                          <p className="text-muted-foreground leading-relaxed text-justify">{feedback.improvements}</p>
                        </div>

                        {/* Sample high-grade answer */}
                        <div className="space-y-1.5 border-t border-border pt-4">
                          <span className="font-bold text-primary uppercase text-[9px] tracking-wider block">Tailored Model Response</span>
                          <div className="p-3 rounded border border-border bg-muted/20 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap text-justify">
                            {activeQ.sampleAnswer}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer actions */}
                  <div className="p-4 border-t border-border bg-card/65 flex justify-between items-center shrink-0">
                    <button
                      onClick={() => handleEvaluateAnswer(activeQ.id, activeQ.question, activeQ.expectedPoints)}
                      disabled={evaluatingId === activeQ.id || !(userAnswers[activeQ.id] || "").trim()}
                      className="inline-flex h-9 items-center gap-1.5 rounded bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow hover:opacity-90 disabled:opacity-50"
                    >
                      {evaluatingId === activeQ.id ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Auditing answer...
                        </>
                      ) : (
                        <>
                          <MessageSquareCode className="h-3.5 w-3.5" />
                          Submit for Feedback
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setActiveQuestionIdx(prev => Math.min(questions.length - 1, prev + 1))}
                      disabled={activeQuestionIdx === questions.length - 1}
                      className="inline-flex h-9 items-center gap-1 rounded border border-border px-4 py-2 text-xs font-semibold hover:bg-muted disabled:opacity-40"
                    >
                      Next Question
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

        </div>
      )}

    </div>
  );
};
