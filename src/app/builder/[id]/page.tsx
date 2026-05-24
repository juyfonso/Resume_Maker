import { prisma } from "../../../lib/db";
import { redirect } from "next/navigation";
import { ResumeContent } from "../../../types/resume";
import { ResumeBuilder } from "../../../components/ResumeBuilder";
import { DashboardShell } from "../../../components/DashboardShell";

export const dynamic = "force-dynamic";

interface BuilderPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function BuilderPage({ params }: BuilderPageProps) {
  const { id } = await params;
  
  const resume = await prisma.resume.findUnique({
    where: { id },
  });

  if (!resume) {
    redirect("/dashboard");
  }

  const initialContent = JSON.parse(resume.content) as ResumeContent;

  return (
    <DashboardShell>
      <ResumeBuilder
        id={resume.id}
        initialTitle={resume.title}
        initialContent={initialContent}
      />
    </DashboardShell>
  );
}
