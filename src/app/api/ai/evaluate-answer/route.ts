import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const apiKey = process.env.GEMINI_API_KEY;

let aiInstance: GoogleGenAI | null = null;

function getAiClient() {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

const EvaluationSchema = z.object({
  score: z.number().min(0).max(100),
  grade: z.enum(["EXCELLENT", "STRONG", "NEEDS_IMPROVEMENT"]),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  improvements: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { prompt } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const client = getAiClient();

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: EvaluationSchema.toJSONSchema(),
        temperature: 0.3,
      },
    });

    if (!response.text) {
      throw new Error("Failed to get response from Gemini API");
    }

    return NextResponse.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error("AI Evaluation failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate evaluation" },
      { status: 500 }
    );
  }
}
