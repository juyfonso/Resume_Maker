import { NextResponse } from "next/server";
import { generateOutreach } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { resume, type, jobContext } = body;

    if (!resume) {
      return NextResponse.json({ error: "Resume content is required" }, { status: 400 });
    }
    if (!type || (type !== "COLD_EMAIL" && type !== "LINKEDIN_MESSAGE")) {
      return NextResponse.json(
        { error: "Type must be either 'COLD_EMAIL' or 'LINKEDIN_MESSAGE'" },
        { status: 400 }
      );
    }

    const outreach = await generateOutreach(resume, type, jobContext);
    return NextResponse.json(outreach);
  } catch (error: any) {
    console.error("AI Outreach generation failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate outreach template" },
      { status: 500 }
    );
  }
}
