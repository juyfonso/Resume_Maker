import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateDocx } from "@/lib/docxGenerator";
import { generatePdf } from "@/lib/pdfGenerator";
import { ResumeContent } from "@/types/resume";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const format = url.searchParams.get("format"); // "pdf" or "docx"

    if (!format || (format !== "pdf" && format !== "docx")) {
      return NextResponse.json(
        { error: "Format must be either 'pdf' or 'docx'" },
        { status: 400 }
      );
    }

    const resume = await prisma.resume.findUnique({
      where: { id },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    const content = JSON.parse(resume.content) as ResumeContent;
    const sanitizedTitle = resume.title.replace(/[^a-zA-Z0-9-_]/g, "_");

    if (format === "docx") {
      const buffer = await generateDocx(content);
      return new Response(new Uint8Array(buffer), {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${sanitizedTitle}.docx"`,
        },
      });
    } else {
      const buffer = await generatePdf(content);
      return new Response(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${sanitizedTitle}.pdf"`,
        },
      });
    }
  } catch (error: any) {
    console.error("Export failed:", error);
    return NextResponse.json(
      { error: "Export failed: " + (error.message || error) },
      { status: 500 }
    );
  }
}
