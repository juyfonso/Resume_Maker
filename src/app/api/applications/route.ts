import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET: Fetch all job applications
export async function GET() {
  try {
    const applications = await prisma.jobApplication.findMany({
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        resume: {
          select: {
            title: true,
          },
        },
      },
    });

    return NextResponse.json(applications);
  } catch (error: any) {
    console.error("Failed to fetch applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// POST: Create a new job application
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { company, title, url, salary, status, resumeId, notes, coverLetter, interviewDate } = body;

    if (!company || !title) {
      return NextResponse.json({ error: "Company and title are required" }, { status: 400 });
    }

    const application = await prisma.jobApplication.create({
      data: {
        company,
        title,
        url: url || null,
        salary: salary || null,
        status: status || "WISHLIST",
        resumeId: resumeId || null,
        notes: notes || null,
        coverLetter: coverLetter || null,
        interviewDate: interviewDate ? new Date(interviewDate) : null,
      },
    });

    return NextResponse.json(application);
  } catch (error: any) {
    console.error("Failed to create application:", error);
    return NextResponse.json(
      { error: "Failed to create application: " + (error.message || error) },
      { status: 500 }
    );
  }
}
