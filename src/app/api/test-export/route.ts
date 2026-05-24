import { NextResponse } from "next/server";
import { generateDocx } from "@/lib/docxGenerator";
import { generatePdf } from "@/lib/pdfGenerator";
import { ResumeContent } from "@/types/resume";
import fs from "fs/promises";
import path from "path";

const mockResume: ResumeContent = {
  personalInfo: {
    fullName: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 019-2834",
    location: "New York, NY",
    website: "https://johndoe.dev",
    linkedin: "https://linkedin.com/in/johndoe",
    github: "https://github.com/johndoe",
  },
  summary: "Experienced Software Engineer with a proven track record of designing, building, and deploying robust cloud services and interactive web interfaces. Specialized in TypeScript, React, Node.js, and SQL databases. Passionate about writing clean, maintainable, and highly parsable code.",
  workExperience: [
    {
      id: "exp-1",
      company: "Tech Solutions Inc.",
      position: "Senior Software Engineer",
      location: "New York, NY",
      startDate: "June 2022",
      endDate: "Present",
      description: [
        "Architected and deployed a highly scalable analytics service using Node.js and PostgreSQL, reducing query response times by 40%.",
        "Led a team of three developers to rebuild the legacy customer portal in React and Next.js, increasing user engagement by 25%.",
        "Established CI/CD deployment pipelines on GitHub Actions, cutting release cycles from two weeks to daily deployments.",
      ],
    },
    {
      id: "exp-2",
      company: "Innovate Web Corp",
      position: "Software Engineer II",
      location: "Remote",
      startDate: "January 2020",
      endDate: "May 2022",
      description: [
        "Developed and optimized RESTful APIs in Express.js supporting 10,000+ daily active users.",
        "Collaborated closely with designers to build a reusable UI component library in Tailwind CSS, accelerating styling velocity by 50%.",
        "Refactored relational database queries to resolve complex query bottlenecks, reducing average page load time by 600ms.",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "State University",
      degree: "Bachelor of Science",
      fieldOfStudy: "Computer Science",
      location: "Albany, NY",
      startDate: "September 2016",
      endDate: "December 2019",
      gpa: "3.8/4.0",
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "ATS Resume Builder Suite",
      description: "A full-stack application enabling users to construct ATS-optimized resumes and track job applications.",
      technologies: ["Next.js", "Prisma", "SQLite", "Tailwind CSS"],
      highlights: [
        "Implemented real-time layout validation checking to flag ATS parsing problems during editing.",
        "Created high-fidelity export routines generating text-selectable vector PDFs and native Microsoft Word files.",
      ],
      url: "https://github.com/johndoe/resume-builder",
    },
  ],
  skills: [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "PostgreSQL",
    "SQLite",
    "Prisma ORM",
    "Tailwind CSS",
    "HTML5/CSS3",
    "Git",
    "Docker",
    "RESTful APIs",
  ],
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Developer - Associate",
      issuer: "Amazon Web Services",
      date: "August 2024",
    },
  ],
};

export async function GET() {
  try {
    console.log("Generating mock resume documents...");
    
    // 1. DOCX
    const docxBuffer = await generateDocx(mockResume);
    const docxPath = path.resolve(process.cwd(), "test_resume.docx");
    await fs.writeFile(docxPath, docxBuffer);
    console.log("Written DOCX to:", docxPath);

    // 2. PDF
    const pdfBuffer = await generatePdf(mockResume);
    const pdfPath = path.resolve(process.cwd(), "test_resume.pdf");
    await fs.writeFile(pdfPath, pdfBuffer);
    console.log("Written PDF to:", pdfPath);

    return NextResponse.json({
      success: true,
      message: "Test resume generated successfully!",
      docxPath,
      pdfPath,
    });
  } catch (error: any) {
    console.error("Test export failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || error,
      },
      { status: 500 }
    );
  }
}
