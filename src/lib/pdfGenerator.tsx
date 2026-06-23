import React from "react";
import { Document, Page, Text, View, StyleSheet, pdf, Image } from "@react-pdf/renderer";
import { ResumeContent } from "../types/resume";

// Create styles matching the professional single-column look
const styles = StyleSheet.create({
  page: {
    paddingTop: 54, // 0.75 in
    paddingBottom: 54,
    paddingLeft: 54,
    paddingRight: 54,
    fontFamily: "Helvetica",
    color: "#000000",
  },
  headerName: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  headerContact: {
    fontSize: 9.5,
    textAlign: "center",
    marginBottom: 2,
    color: "#333333",
  },
  headerLinks: {
    fontSize: 9,
    textAlign: "center",
    marginBottom: 10,
    color: "#444444",
  },
  sectionTitleContainer: {
    marginTop: 14,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#444444",
    paddingBottom: 2,
  },
  sectionTitle: {
    fontSize: 11.5,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryText: {
    fontSize: 10,
    lineHeight: 1.3,
    marginBottom: 8,
  },
  entryHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    marginBottom: 2,
  },
  entrySubHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  entryTitle: {
    fontSize: 10.5,
    fontWeight: "bold",
  },
  entryDate: {
    fontSize: 10,
    fontWeight: "bold",
  },
  entrySubtitle: {
    fontSize: 10,
    fontStyle: "italic",
    color: "#333333",
  },
  entryLocation: {
    fontSize: 9.5,
    fontStyle: "italic",
    color: "#444444",
  },
  bulletPointContainer: {
    flexDirection: "row",
    marginBottom: 3,
    paddingLeft: 8,
  },
  bulletSign: {
    width: 8,
    fontSize: 10,
    lineHeight: 1.3,
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 1.3,
  },
  skillsText: {
    fontSize: 10,
    lineHeight: 1.3,
    marginTop: 4,
    marginBottom: 8,
  },
  certRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    marginTop: 4,
  },
  certName: {
    fontSize: 10,
    fontWeight: "bold",
  },
  certDate: {
    fontSize: 9.5,
  },
  headerContainerLeft: {
    flexDirection: "row",
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 12,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  profileImage: {
    width: 72,
    height: 84,
    borderRadius: 4,
    objectFit: "cover",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  headerTextContainer: {
    flex: 1,
  },
  headerNameLeft: {
    fontSize: 15,
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  headerContactLeft: {
    fontSize: 9,
    marginBottom: 2,
    color: "#333333",
  },
  headerLinksLeft: {
    fontSize: 8.5,
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: "#E2E8F0",
    color: "#444444",
  },
});

interface ResumePDFProps {
  content: ResumeContent;
}

export const ResumePDFDocument: React.FC<ResumePDFProps> = ({ content }) => {
  const contactDetails: string[] = [];
  if (content.personalInfo.phone) contactDetails.push(content.personalInfo.phone);
  if (content.personalInfo.email) contactDetails.push(content.personalInfo.email);
  if (content.personalInfo.location) contactDetails.push(content.personalInfo.location);

  const links: string[] = [];
  if (content.personalInfo.website) links.push(content.personalInfo.website.replace(/^https?:\/\//, ""));
  if (content.personalInfo.linkedin) links.push(content.personalInfo.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, "linkedin.com/in/"));
  if (content.personalInfo.github) links.push(content.personalInfo.github.replace(/^https?:\/\/(www\.)?github\.com\//, "github.com/"));

  return (
    <Document title={`${content.personalInfo.fullName} Resume`}>
      <Page size="LETTER" style={styles.page}>
        {/* HEADER */}
        {content.personalInfo.profileImage ? (
          <View style={styles.headerContainerLeft}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={content.personalInfo.profileImage} style={styles.profileImage} />
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerNameLeft}>{content.personalInfo.fullName}</Text>
              
              {content.personalInfo.location && (
                <Text style={styles.headerContactLeft}>{content.personalInfo.location}</Text>
              )}
              
              <Text style={styles.headerContactLeft}>
                {[content.personalInfo.email, content.personalInfo.phone].filter(Boolean).join("  |  ")}
              </Text>

              {links.length > 0 && (
                <View style={styles.headerLinksLeft}>
                  {content.personalInfo.linkedin && (
                    <Text style={{ marginBottom: 1 }}>
                      Linkedin: {content.personalInfo.linkedin}
                    </Text>
                  )}
                  {content.personalInfo.github && (
                    <Text style={{ marginBottom: 1 }}>
                      Github: {content.personalInfo.github}
                    </Text>
                  )}
                  {content.personalInfo.website && (
                    <Text>
                      Portfolio: {content.personalInfo.website}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>
        ) : (
          <View style={{ marginBottom: 10 }}>
            <Text style={styles.headerName}>{content.personalInfo.fullName}</Text>
            {contactDetails.length > 0 && (
              <Text style={styles.headerContact}>{contactDetails.join("  |  ")}</Text>
            )}
            {links.length > 0 && (
              <Text style={styles.headerLinks}>{links.join("  |  ")}</Text>
            )}
          </View>
        )}

        {/* Career Objective */}
        {content.summary && content.summary.trim() && (
          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Career Objective</Text>
            </View>
            <Text style={styles.summaryText}>{content.summary}</Text>
          </View>
        )}

        {/* EDUCATION */}
        {content.education && content.education.length > 0 && (
          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Education</Text>
            </View>
            {content.education.map((edu) => (
              <View key={edu.id} style={{ marginBottom: 4 }}>
                <View style={styles.entryHeaderRow}>
                  <Text style={styles.entryTitle}>{edu.institution}</Text>
                  <Text style={styles.entryDate}>{edu.startDate} - {edu.endDate}</Text>
                </View>
                <View style={styles.entrySubHeaderRow}>
                  <Text style={styles.entrySubtitle}>
                    {edu.degree} in {edu.fieldOfStudy}{edu.gpa ? `, GPA: ${edu.gpa}` : ""}
                  </Text>
                  <Text style={styles.entryLocation}>{edu.location || ""}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* WORKING EXPERIENCE */}
        {content.workExperience && content.workExperience.length > 0 && (
          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Working Experience</Text>
            </View>
            {content.workExperience.map((job) => (
              <View key={job.id} style={{ marginBottom: 4 }}>
                <View style={styles.entryHeaderRow}>
                  <Text style={styles.entryTitle}>{job.company}</Text>
                  <Text style={styles.entryDate}>{job.startDate} - {job.endDate}</Text>
                </View>
                <View style={styles.entrySubHeaderRow}>
                  <Text style={styles.entrySubtitle}>{job.position}</Text>
                  <Text style={styles.entryLocation}>{job.location || ""}</Text>
                </View>
                {job.description.map((bullet, idx) => (
                  <View key={idx} style={styles.bulletPointContainer}>
                    <Text style={styles.bulletSign}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* PROJECTS */}
        {content.projects && content.projects.length > 0 && (
          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Projects</Text>
            </View>
            {content.projects.map((proj) => (
              <View key={proj.id} style={{ marginBottom: 4 }}>
                <View style={styles.entryHeaderRow}>
                  <Text style={styles.entryTitle}>{proj.name}</Text>
                  <Text style={styles.entryDate}>{proj.url ? proj.url.replace(/^https?:\/\//, "") : ""}</Text>
                </View>
                {proj.description && <Text style={styles.summaryText}>{proj.description}</Text>}
                {proj.highlights && proj.highlights.map((highlight, idx) => (
                  <View key={idx} style={styles.bulletPointContainer}>
                    <Text style={styles.bulletSign}>•</Text>
                    <Text style={styles.bulletText}>{highlight}</Text>
                  </View>
                ))}
                {proj.technologies && proj.technologies.length > 0 && (
                  <View style={styles.bulletPointContainer}>
                    <Text style={styles.bulletSign}>•</Text>
                    <Text style={styles.bulletText}>
                      <Text style={{ fontWeight: "bold" }}>Technologies Used: </Text>
                      {proj.technologies.join(", ")}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* SKILLS */}
        {content.skills && content.skills.length > 0 && (
          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Skills</Text>
            </View>
            <Text style={styles.skillsText}>{content.skills.join(", ")}</Text>
          </View>
        )}

        {/* CERTIFICATIONS */}
        {content.certifications && content.certifications.length > 0 && (
          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Certifications</Text>
            </View>
            {content.certifications.map((cert) => (
              <View key={cert.id} style={styles.certRow}>
                <Text style={styles.certName}>{cert.name} - {cert.issuer}</Text>
                <Text style={styles.certDate}>{cert.date}</Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export async function generatePdf(content: ResumeContent): Promise<Buffer> {
  const blob = await pdf(<ResumePDFDocument content={content} />).toBlob();
  const arrayBuffer = await blob.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
