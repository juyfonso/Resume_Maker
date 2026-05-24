import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ResumeContent } from "@/types/resume";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// GET: Retrieve a specific resume
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const resume = await prisma.resume.findUnique({
      where: { id },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...resume,
      content: JSON.parse(resume.content) as ResumeContent,
    });
  } catch (error: any) {
    console.error("Failed to fetch resume:", error);
    return NextResponse.json(
      { error: "Failed to fetch resume: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// PUT: Update a specific resume
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, content } = body;

    const dataToUpdate: any = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (content !== undefined) dataToUpdate.content = JSON.stringify(content);

    const updatedResume = await prisma.resume.update({
      where: { id },
      data: dataToUpdate,
    });

    return NextResponse.json({
      ...updatedResume,
      content: content || JSON.parse(updatedResume.content),
    });
  } catch (error: any) {
    console.error("Failed to update resume:", error);
    return NextResponse.json(
      { error: "Failed to update resume: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// DELETE: Delete a specific resume
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await prisma.resume.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Resume deleted successfully" });
  } catch (error: any) {
    console.error("Failed to delete resume:", error);
    return NextResponse.json(
      { error: "Failed to delete resume: " + (error.message || error) },
      { status: 500 }
    );
  }
}
