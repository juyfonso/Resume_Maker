import { Document, Packer, Paragraph, TextRun, HeadingLevel, TabStopType, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun } from "docx";
import { ResumeContent } from "../types/resume";

const RIGHT_MARGIN_TWIPS = 9360; // 6.5 inches (8.5 inch page - 2 inch margins) * 1440 twips/inch

// Helpers to format text
const fontStack = "Calibri";

function createTextRun(text: string, options: { bold?: boolean; italic?: boolean; size?: number; color?: string } = {}) {
  return new TextRun({
    text,
    font: fontStack,
    bold: options.bold ?? false,
    italics: options.italic ?? false,
    size: options.size ?? 21, // 10.5 pt
    color: options.color ?? "000000",
  });
}

function createDivider() {
  return new Paragraph({
    text: "",
    spacing: { before: 100, after: 100 },
  });
}

function createSectionHeader(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    keepNext: true,
    border: {
      bottom: {
        color: "444444",
        space: 4,
        style: "single",
        size: 8, // ~1pt
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        font: fontStack,
        bold: true,
        size: 24, // 12pt
        color: "000000",
      }),
    ],
  });
}

function renderCenteredHeader(children: any[], content: ResumeContent) {
  // 1. HEADER SECTION (Centred Name and contact info)
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: content.personalInfo.fullName.toUpperCase(),
          font: fontStack,
          bold: true,
          size: 32, // 16pt
          color: "000000",
        }),
      ],
    })
  );

  const contactDetails: string[] = [];
  if (content.personalInfo.phone) contactDetails.push(content.personalInfo.phone);
  if (content.personalInfo.email) contactDetails.push(content.personalInfo.email);
  if (content.personalInfo.location) contactDetails.push(content.personalInfo.location);

  if (contactDetails.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          createTextRun(contactDetails.join("  |  "), { size: 20 }), // 10pt
        ],
      })
    );
  }

  const links: string[] = [];
  if (content.personalInfo.website) links.push(content.personalInfo.website.replace(/^https?:\/\//, ""));
  if (content.personalInfo.linkedin) links.push(content.personalInfo.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "linkedin.com/in/"));
  if (content.personalInfo.github) links.push(content.personalInfo.github.replace(/^https?:\/\/(www\.)?github\.com\//, "github.com/"));

  if (links.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          createTextRun(links.join("  |  "), { size: 19 }), // 9.5pt
        ],
      })
    );
  }
}

export async function generateDocx(content: ResumeContent): Promise<Buffer> {
  const children: any[] = [];

  // 1. HEADER SECTION
  if (content.personalInfo.profileImage) {
    try {
      const base64Data = content.personalInfo.profileImage.split(",")[1];
      const rightCellChildren: Paragraph[] = [];

      // Name
      rightCellChildren.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: content.personalInfo.fullName.toUpperCase(),
              font: fontStack,
              bold: true,
              size: 30, // 15pt
              color: "000000",
            }),
          ],
        })
      );

      // Location
      if (content.personalInfo.location) {
        rightCellChildren.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              createTextRun(content.personalInfo.location, { size: 20, italic: true }),
            ],
          })
        );
      }

      // Email & Phone
      const contactInfo = [content.personalInfo.email, content.personalInfo.phone].filter(Boolean).join("  |  ");
      if (contactInfo) {
        rightCellChildren.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [
              createTextRun(contactInfo, { size: 20 }),
            ],
          })
        );
      }

      // Links (LinkedIn, GitHub, Portfolio)
      const rightLinks: string[] = [];
      if (content.personalInfo.linkedin) rightLinks.push(`Linkedin : ${content.personalInfo.linkedin}`);
      if (content.personalInfo.github) rightLinks.push(`Github: ${content.personalInfo.github}`);
      if (content.personalInfo.website) rightLinks.push(`Portfolio: ${content.personalInfo.website}`);

      if (rightLinks.length > 0) {
        // Divider paragraph: a thin horizontal line inside the table cell
        rightCellChildren.push(
          new Paragraph({
            spacing: { before: 80, after: 80 },
            border: {
              top: {
                color: "E2E8F0",
                space: 4,
                style: "single",
                size: 4, // ~0.5pt
              },
            },
            children: [],
          })
        );

        rightLinks.forEach((linkText) => {
          rightCellChildren.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                createTextRun(linkText, { size: 19 }), // 9.5pt
              ],
            })
          );
        });
      }

      const headerTable = new Table({
        width: {
          size: 9360,
          type: WidthType.DXA,
        },
        borders: {
          top: { style: BorderStyle.NONE },
          bottom: { style: BorderStyle.NONE },
          left: { style: BorderStyle.NONE },
          right: { style: BorderStyle.NONE },
          insideHorizontal: { style: BorderStyle.NONE },
          insideVertical: { style: BorderStyle.NONE },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: {
                  size: 1600,
                  type: WidthType.DXA,
                },
                children: [
                  new Paragraph({
                    children: [
                      new ImageRun({
                        data: Buffer.from(base64Data, "base64"),
                        transformation: {
                          width: 72,
                          height: 84,
                        },
                      } as any),
                    ],
                  }),
                ],
              }),
              new TableCell({
                width: {
                  size: 7760,
                  type: WidthType.DXA,
                },
                children: rightCellChildren,
              }),
            ],
          }),
        ],
      });

      children.push(headerTable);
      children.push(new Paragraph({ spacing: { after: 200 } }));
    } catch (err) {
      console.error("Failed to render docx image:", err);
      renderCenteredHeader(children, content);
    }
  } else {
    renderCenteredHeader(children, content);
  }

  // 2. Career Objective
  if (content.summary && content.summary.trim()) {
    children.push(createSectionHeader("Career Objective"));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          createTextRun(content.summary, { size: 21 }),
        ],
      })
    );
  }

  // 3. WORKING EXPERIENCE
  if (content.workExperience && content.workExperience.length > 0) {
    children.push(createSectionHeader("Working Experience"));
    
    content.workExperience.forEach((job, index) => {
      children.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: RIGHT_MARGIN_TWIPS,
            },
          ],
          spacing: { before: index > 0 ? 140 : 60, after: 40 },
          keepNext: true,
          children: [
            createTextRun(job.company, { bold: true, size: 22 }),
            createTextRun(`\t${job.startDate} - ${job.endDate}`, { bold: true, size: 21 }),
          ],
        })
      );

      children.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: RIGHT_MARGIN_TWIPS,
            },
          ],
          spacing: { after: 80 },
          keepNext: true,
          children: [
            createTextRun(job.position, { italic: true, size: 21 }),
            createTextRun(job.location ? `\t${job.location}` : "", { italic: true, size: 20 }),
          ],
        })
      );

      job.description.forEach((bullet) => {
        if (bullet && bullet.trim()) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 60 },
              children: [
                createTextRun(bullet, { size: 21 }),
              ],
            })
          );
        }
      });
    });
  }

  // 4. EDUCATION
  if (content.education && content.education.length > 0) {
    children.push(createSectionHeader("Education"));

    content.education.forEach((edu, index) => {
      children.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: RIGHT_MARGIN_TWIPS,
            },
          ],
          spacing: { before: index > 0 ? 140 : 60, after: 40 },
          keepNext: true,
          children: [
            createTextRun(edu.institution, { bold: true, size: 22 }),
            createTextRun(`\t${edu.startDate} - ${edu.endDate}`, { bold: true, size: 21 }),
          ],
        })
      );

      const eduSecondLine = `${edu.degree} in ${edu.fieldOfStudy}${edu.gpa ? `, GPA: ${edu.gpa}` : ""}`;
      children.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: RIGHT_MARGIN_TWIPS,
            },
          ],
          spacing: { after: 60 },
          keepNext: true,
          children: [
            createTextRun(eduSecondLine, { italic: true, size: 21 }),
            createTextRun(edu.location ? `\t${edu.location}` : "", { italic: true, size: 20 }),
          ],
        })
      );
    });
  }

  // 5. PROJECTS
  if (content.projects && content.projects.length > 0) {
    children.push(createSectionHeader("Projects"));

    content.projects.forEach((proj, index) => {
      const projTitle = proj.name;
      children.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: RIGHT_MARGIN_TWIPS,
            },
          ],
          spacing: { before: index > 0 ? 140 : 60, after: 40 },
          keepNext: true,
          children: [
            createTextRun(projTitle, { bold: true, size: 22 }),
            createTextRun(proj.url ? `\t${proj.url.replace(/^https?:\/\//, "")}` : "", { size: 20 }),
          ],
        })
      );

      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            createTextRun(proj.description, { size: 21 }),
          ],
        })
      );

      if (proj.highlights && proj.highlights.length > 0) {
        proj.highlights.forEach((highlight) => {
          if (highlight && highlight.trim()) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [
                  createTextRun(highlight, { size: 21 }),
                ],
              })
            );
          }
        });
      }

      if (proj.technologies && proj.technologies.length > 0) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 40 },
            children: [
              createTextRun("Technologies Used: ", { bold: true, size: 21 }),
              createTextRun(proj.technologies.join(", "), { size: 21 }),
            ],
          })
        );
      }
    });
  }

  // 6. SKILLS
  if (content.skills && content.skills.length > 0) {
    children.push(createSectionHeader("Skills"));
    children.push(
      new Paragraph({
        spacing: { before: 60, after: 120 },
        children: [
          createTextRun(content.skills.join(", "), { size: 21 }),
        ],
      })
    );
  }

  // 7. CERTIFICATIONS
  if (content.certifications && content.certifications.length > 0) {
    children.push(createSectionHeader("Certifications"));

    content.certifications.forEach((cert, index) => {
      children.push(
        new Paragraph({
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: RIGHT_MARGIN_TWIPS,
            },
          ],
          spacing: { before: index > 0 ? 80 : 60, after: 60 },
          children: [
            createTextRun(`${cert.name} - ${cert.issuer}`, { bold: true, size: 21 }),
            createTextRun(`\t${cert.date}`, { size: 21 }),
          ],
        })
      );
    });
  }

  // Wrap in standard letter document structure
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,    // 1 inch
              bottom: 1440, // 1 inch
              left: 1440,   // 1 inch
              right: 1440,  // 1 inch
            },
          },
        },
        children: children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
}
