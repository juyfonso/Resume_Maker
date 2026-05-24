import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ResumeContent } from "@/types/resume";

const defaultResumeContent: ResumeContent = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
  },
  summary: "",
  workExperience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
};

// GET: List all resumes
export async function GET() {
  try {
    const resumes = await prisma.resume.findMany({
      orderBy: {
        updatedAt: "desc",
      },
    });

    // Parse stringified content back to JSON
    const parsedResumes = resumes.map((resume: any) => ({
      ...resume,
      content: JSON.parse(resume.content) as ResumeContent,
    }));

    return NextResponse.json(parsedResumes);
  } catch (error: any) {
    console.error("Failed to fetch resumes:", error);
    return NextResponse.json(
      { error: "Failed to fetch resumes: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// POST: Create a new resume
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const initialContent = content || defaultResumeContent;

    const newResume = await prisma.resume.create({
      data: {
        title,
        content: JSON.stringify(initialContent),
      },
    });

    return NextResponse.json({
      ...newResume,
      content: initialContent,
    });
  } catch (error: any) {
    console.error("Failed to create resume:", error);
    return NextResponse.json(
      { error: "Failed to create resume: " + (error.message || error) },
      { status: 500 }
    );
  }
}
