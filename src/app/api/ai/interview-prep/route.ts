import { NextResponse } from "next/server";
import { generateInterviewPrep } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { resume, jobDescription } = body;

    if (!resume) {
      return NextResponse.json({ error: "Resume content is required" }, { status: 400 });
    }
    if (!jobDescription) {
      return NextResponse.json({ error: "Job description is required" }, { status: 400 });
    }

    const prepData = await generateInterviewPrep(resume, jobDescription);
    return NextResponse.json(prepData);
  } catch (error: any) {
    console.error("AI Interview prep generation failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate interview questions" },
      { status: 500 }
    );
  }
}
