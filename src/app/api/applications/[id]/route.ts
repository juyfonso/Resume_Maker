import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// PUT: Update a specific job application
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Extract updateable fields
    const { company, title, url, salary, status, resumeId, notes, coverLetter, interviewDate } = body;

    const dataToUpdate: any = {};
    if (company !== undefined) dataToUpdate.company = company;
    if (title !== undefined) dataToUpdate.title = title;
    if (url !== undefined) dataToUpdate.url = url;
    if (salary !== undefined) dataToUpdate.salary = salary;
    if (status !== undefined) dataToUpdate.status = status;
    if (resumeId !== undefined) dataToUpdate.resumeId = resumeId;
    if (notes !== undefined) dataToUpdate.notes = notes;
    if (coverLetter !== undefined) dataToUpdate.coverLetter = coverLetter;
    if (interviewDate !== undefined) dataToUpdate.interviewDate = interviewDate ? new Date(interviewDate) : null;

    const updatedApplication = await prisma.jobApplication.update({
      where: { id },
      data: dataToUpdate,
    });

    return NextResponse.json(updatedApplication);
  } catch (error: any) {
    console.error("Failed to update application:", error);
    return NextResponse.json(
      { error: "Failed to update application: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// DELETE: Delete a specific job application
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await prisma.jobApplication.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Application deleted successfully" });
  } catch (error: any) {
    console.error("Failed to delete application:", error);
    return NextResponse.json(
      { error: "Failed to delete application: " + (error.message || error) },
      { status: 500 }
    );
  }
}
