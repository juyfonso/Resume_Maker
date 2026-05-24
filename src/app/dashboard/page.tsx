import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/DashboardShell";
import { DashboardContent } from "@/components/DashboardContent";
import { ResumeData, ResumeContent, JobApplicationData, JobStatus } from "@/types/resume";

// Force Next.js to run this page dynamically to always fetch fresh entries
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // Fetch Resumes
  const dbResumes = await prisma.resume.findMany({
    orderBy: {
      updatedAt: "desc",
    },
  });

  const parsedResumes: ResumeData[] = dbResumes.map((resume: any) => ({
    id: resume.id,
    title: resume.title,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
    content: JSON.parse(resume.content) as ResumeContent,
  }));

  // Fetch Job Applications
  const dbApplications = await prisma.jobApplication.findMany({
    orderBy: {
      updatedAt: "desc",
    },
  });

  const formattedApplications: JobApplicationData[] = dbApplications.map((app: any) => ({
    id: app.id,
    company: app.company,
    title: app.title,
    url: app.url || undefined,
    salary: app.salary || undefined,
    status: app.status as JobStatus,
    createdAt: app.createdAt,
    updatedAt: app.updatedAt,
    resumeId: app.resumeId || undefined,
    coverLetter: app.coverLetter || undefined,
    notes: app.notes || undefined,
    interviewDate: app.interviewDate || undefined,
  }));

  return (
    <DashboardShell>
      <DashboardContent
        initialResumes={parsedResumes}
        initialApplications={formattedApplications}
      />
    </DashboardShell>
  );
}
