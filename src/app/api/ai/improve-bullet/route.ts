import { NextResponse } from "next/server";
import { improveBulletPoint } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bulletText, context } = body;

    if (!bulletText) {
      return NextResponse.json({ error: "Bullet text is required" }, { status: 400 });
    }

    const improvement = await improveBulletPoint(bulletText, context);
    return NextResponse.json(improvement);
  } catch (error: any) {
    console.error("AI Bullet point improvement failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to improve bullet point" },
      { status: 500 }
    );
  }
}
