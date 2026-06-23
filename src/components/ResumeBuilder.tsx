"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Save, 
  Download, 
  Sparkles, 
  Trash2, 
  Plus, 
  ChevronUp, 
  ChevronDown, 
  Check, 
  AlertTriangle,
  FileText,
  FileCheck,
  RefreshCw,
  Search,
  Eye,
  Settings,
  X,
  ExternalLink
} from "lucide-react";
import { ResumeContent, WorkExperience, Education, Project, Certification } from "../types/resume";
import { AtsReport } from "../lib/gemini";

interface CommaSeparatedInputProps {
  value: string[];
  onChange: (newValue: string[]) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
}

const CommaSeparatedInput: React.FC<CommaSeparatedInputProps> = ({
  value,
  onChange,
  placeholder,
  className,
  rows
}) => {
  const [localText, setLocalText] = useState(() => (value || []).join(", "));

  useEffect(() => {
    const currentParsed = localText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    
    const valueSafe = value || [];
    const match = 
      currentParsed.length === valueSafe.length &&
      currentParsed.every((val, index) => val === valueSafe[index]);

    if (!match) {
      setLocalText(valueSafe.join(", "));
    }
  }, [value, localText]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = e.target.value;
    setLocalText(val);
    
    const parsed = val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    
    onChange(parsed);
  };

  if (rows) {
    return (
      <textarea
        rows={rows}
        value={localText}
        onChange={handleChange}
        placeholder={placeholder}
        className={className}
      />
    );
  }

  return (
    <input
      type="text"
      value={localText}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
    />
  );
};

interface ResumeBuilderProps {
  id: string;
  initialTitle: string;
  initialContent: ResumeContent;
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  id,
  initialTitle,
  initialContent
}) => {
  const router = useRouter();
  
  // State
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState<ResumeContent>(initialContent);
  const [activeFormTab, setActiveFormTab] = useState<"personal" | "summary" | "experience" | "education" | "projects" | "skills" | "certifications">("personal");
  const [activePreviewTab, setActivePreviewTab] = useState<"preview" | "ats">("preview");
  const [saveStatus, setSaveStatus] = useState<"SAVED" | "SAVING" | "UNSAVED">("SAVED");
  
  // ATS Scanner state
  const [jobDescription, setJobDescription] = useState("");
  const [atsReport, setAtsReport] = useState<AtsReport | null>(null);
  const [scanning, setScanning] = useState(false);
  const [atsError, setAtsError] = useState<string | null>(null);

  // AI Bullet point polisher state
  const [polishOpen, setPolishOpen] = useState(false);
  const [polishBulletIndex, setPolishBulletIndex] = useState<{ expId?: string; projId?: string; index: number } | null>(null);
  const [polishOriginalText, setPolishOriginalText] = useState("");
  const [polishContext, setPolishContext] = useState("");
  const [polishResult, setPolishResult] = useState<any | null>(null);
  const [polishing, setPolishing] = useState(false);

  // Debounced auto-save
  useEffect(() => {
    if (saveStatus === "SAVED") return;

    const delayDebounceFn = setTimeout(async () => {
      setSaveStatus("SAVING");
      try {
        const res = await fetch(`/api/resumes/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content }),
        });

        if (res.ok) {
          setSaveStatus("SAVED");
        } else {
          setSaveStatus("UNSAVED");
        }
      } catch (err) {
        console.error("Auto-save failed:", err);
        setSaveStatus("UNSAVED");
      }
    }, 1500);

    return () => clearTimeout(delayDebounceFn);
  }, [title, content, id, saveStatus]);

  // Handle value changes
  const handleContentChange = useCallback((updater: (prev: ResumeContent) => ResumeContent) => {
    setContent((prev) => updater(prev));
    setSaveStatus("UNSAVED");
  }, []);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    setSaveStatus("UNSAVED");
  };

  // Reordering helpers
  const moveItem = <T,>(list: T[], index: number, direction: "up" | "down"): T[] => {
    const newList = [...list];
    if (direction === "up" && index > 0) {
      const temp = newList[index];
      newList[index] = newList[index - 1];
      newList[index - 1] = temp;
    } else if (direction === "down" && index < list.length - 1) {
      const temp = newList[index];
      newList[index] = newList[index + 1];
      newList[index + 1] = temp;
    }
    return newList;
  };

  // ----------------------------------------------------
  // WORK EXPERIENCE HANDLERS
  // ----------------------------------------------------
  const addExperience = () => {
    handleContentChange((prev) => ({
      ...prev,
      workExperience: [
        ...(prev.workExperience || []),
        {
          id: `exp-${Date.now()}`,
          company: "",
          position: "",
          location: "",
          startDate: "",
          endDate: "",
          description: [""],
        },
      ],
    }));
  };

  const updateExperience = (index: number, field: keyof WorkExperience, value: any) => {
    handleContentChange((prev) => {
      const updated = [...prev.workExperience];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, workExperience: updated };
    });
  };

  const deleteExperience = (index: number) => {
    handleContentChange((prev) => ({
      ...prev,
      workExperience: prev.workExperience.filter((_, i) => i !== index),
    }));
  };

  const moveExperience = (index: number, direction: "up" | "down") => {
    handleContentChange((prev) => ({
      ...prev,
      workExperience: moveItem(prev.workExperience, index, direction),
    }));
  };

  const addExperienceBullet = (expIndex: number) => {
    handleContentChange((prev) => {
      const updated = [...prev.workExperience];
      updated[expIndex] = {
        ...updated[expIndex],
        description: [...updated[expIndex].description, ""],
      };
      return { ...prev, workExperience: updated };
    });
  };

  const updateExperienceBullet = (expIndex: number, bulletIndex: number, value: string) => {
    handleContentChange((prev) => {
      const updated = [...prev.workExperience];
      const newDesc = [...updated[expIndex].description];
      newDesc[bulletIndex] = value;
      updated[expIndex] = { ...updated[expIndex], description: newDesc };
      return { ...prev, workExperience: updated };
    });
  };

  const deleteExperienceBullet = (expIndex: number, bulletIndex: number) => {
    handleContentChange((prev) => {
      const updated = [...prev.workExperience];
      updated[expIndex] = {
        ...updated[expIndex],
        description: updated[expIndex].description.filter((_, i) => i !== bulletIndex),
      };
      return { ...prev, workExperience: updated };
    });
  };

  // ----------------------------------------------------
  // EDUCATION HANDLERS
  // ----------------------------------------------------
  const addEducation = () => {
    handleContentChange((prev) => ({
      ...prev,
      education: [
        ...(prev.education || []),
        {
          id: `edu-${Date.now()}`,
          institution: "",
          degree: "",
          fieldOfStudy: "",
          location: "",
          startDate: "",
          endDate: "",
        },
      ],
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: any) => {
    handleContentChange((prev) => {
      const updated = [...prev.education];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, education: updated };
    });
  };

  const deleteEducation = (index: number) => {
    handleContentChange((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const moveEducation = (index: number, direction: "up" | "down") => {
    handleContentChange((prev) => ({
      ...prev,
      education: moveItem(prev.education, index, direction),
    }));
  };

  // ----------------------------------------------------
  // PROJECTS HANDLERS
  // ----------------------------------------------------
  const addProject = () => {
    handleContentChange((prev) => ({
      ...prev,
      projects: [
        ...(prev.projects || []),
        {
          id: `proj-${Date.now()}`,
          name: "",
          description: "",
          technologies: [],
          highlights: [""],
        },
      ],
    }));
  };

  const updateProject = (index: number, field: keyof Project, value: any) => {
    handleContentChange((prev) => {
      const updated = [...prev.projects];
      if (field === "technologies") {
        updated[index] = { ...updated[index], technologies: value.split(",").map((s: string) => s.trim()).filter(Boolean) };
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return { ...prev, projects: updated };
    });
  };

  const deleteProject = (index: number) => {
    handleContentChange((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  const moveProject = (index: number, direction: "up" | "down") => {
    handleContentChange((prev) => ({
      ...prev,
      projects: moveItem(prev.projects, index, direction),
    }));
  };

  const addProjectHighlight = (projIndex: number) => {
    handleContentChange((prev) => {
      const updated = [...prev.projects];
      updated[projIndex] = {
        ...updated[projIndex],
        highlights: [...(updated[projIndex].highlights || []), ""],
      };
      return { ...prev, projects: updated };
    });
  };

  const updateProjectHighlight = (projIndex: number, highlightIndex: number, value: string) => {
    handleContentChange((prev) => {
      const updated = [...prev.projects];
      const newHigh = [...(updated[projIndex].highlights || [])];
      newHigh[highlightIndex] = value;
      updated[projIndex] = { ...updated[projIndex], highlights: newHigh };
      return { ...prev, projects: updated };
    });
  };

  const deleteProjectHighlight = (projIndex: number, highlightIndex: number) => {
    handleContentChange((prev) => {
      const updated = [...prev.projects];
      updated[projIndex] = {
        ...updated[projIndex],
        highlights: (updated[projIndex].highlights || []).filter((_, i) => i !== highlightIndex),
      };
      return { ...prev, projects: updated };
    });
  };

  // ----------------------------------------------------
  // CERTIFICATIONS HANDLERS
  // ----------------------------------------------------
  const addCertification = () => {
    handleContentChange((prev) => ({
      ...prev,
      certifications: [
        ...(prev.certifications || []),
        {
          id: `cert-${Date.now()}`,
          name: "",
          issuer: "",
          date: "",
        },
      ],
    }));
  };

  const updateCertification = (index: number, field: keyof Certification, value: any) => {
    handleContentChange((prev) => {
      const updated = [...prev.certifications];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, certifications: updated };
    });
  };

  const deleteCertification = (index: number) => {
    handleContentChange((prev) => ({
      ...prev,
      certifications: (prev.certifications || []).filter((_, i) => i !== index),
    }));
  };

  const moveCertification = (index: number, direction: "up" | "down") => {
    handleContentChange((prev) => ({
      ...prev,
      certifications: moveItem(prev.certifications || [], index, direction),
    }));
  };

  // ----------------------------------------------------
  // AI ACTION: POLISH BULLET POINT
  // ----------------------------------------------------
  const openPolishModal = (originalText: string, index: number, expId?: string, projId?: string) => {
    setPolishOriginalText(originalText);
    setPolishBulletIndex({ expId, projId, index });
    setPolishContext("");
    setPolishResult(null);
    setPolishOpen(true);
  };

  const runPolish = async () => {
    if (!polishOriginalText.trim()) return;
    setPolishing(true);
    setPolishResult(null);
    try {
      const res = await fetch("/api/ai/improve-bullet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bulletText: polishOriginalText, context: polishContext }),
      });
      if (res.ok) {
        const data = await res.json();
        setPolishResult(data);
      } else {
        alert("Failed to polish bullet point. Check console/logs.");
      }
    } catch (err) {
      console.error(err);
      alert("Error calling Gemini API.");
    } finally {
      setPolishing(false);
    }
  };

  const applyPolishedBullet = () => {
    if (!polishResult || !polishBulletIndex) return;
    const { expId, projId, index } = polishBulletIndex;

    if (expId) {
      handleContentChange((prev) => {
        const updated = [...prev.workExperience];
        const expIdx = updated.findIndex((e) => e.id === expId);
        if (expIdx !== -1) {
          const newDesc = [...updated[expIdx].description];
          newDesc[index] = polishResult.improvedText;
          updated[expIdx] = { ...updated[expIdx], description: newDesc };
        }
        return { ...prev, workExperience: updated };
      });
    } else if (projId) {
      handleContentChange((prev) => {
        const updated = [...prev.projects];
        const projIdx = updated.findIndex((p) => p.id === projId);
        if (projIdx !== -1) {
          const newHigh = [...(updated[projIdx].highlights || [])];
          newHigh[index] = polishResult.improvedText;
          updated[projIdx] = { ...updated[projIdx], highlights: newHigh };
        }
        return { ...prev, projects: updated };
      });
    }

    setPolishOpen(false);
  };

  // ----------------------------------------------------
  // AI ACTION: ATS SCAN MATCHING
  // ----------------------------------------------------
  const runAtsScan = async () => {
    if (!jobDescription.trim()) return;
    setScanning(true);
    setAtsError(null);
    try {
      const res = await fetch("/api/ai/ats-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: content, jobDescription }),
      });
      if (res.ok) {
        const report = await res.json();
        setAtsReport(report);
      } else {
        const errData = await res.json();
        setAtsError(errData.error || "Failed to parse match report.");
      }
    } catch (err: any) {
      console.error(err);
      setAtsError(err.message || "An unexpected error occurred.");
    } finally {
      setScanning(false);
    }
  };

  // Apply suggested bullet point directly from ATS analysis recommendations
  const applyAtsSuggestedBullet = (originalText: string, suggestedText: string) => {
    handleContentChange((prev) => {
      // 1. Search work experiences
      const updatedExp = prev.workExperience.map((exp) => {
        const updatedDesc = exp.description.map((bullet) => 
          bullet.trim() === originalText.trim() ? suggestedText : bullet
        );
        return { ...exp, description: updatedDesc };
      });

      // 2. Search projects
      const updatedProj = prev.projects.map((proj) => {
        const updatedHigh = (proj.highlights || []).map((highlight) => 
          highlight.trim() === originalText.trim() ? suggestedText : highlight
        );
        return { ...proj, highlights: updatedHigh };
      });

      return {
        ...prev,
        workExperience: updatedExp,
        projects: updatedProj,
      };
    });

    // Remove the applied suggestion from report list to reflect completion
    if (atsReport) {
      setAtsReport({
        ...atsReport,
        bulletPointSuggestions: atsReport.bulletPointSuggestions.filter(
          (sug) => sug.originalText !== originalText
        ),
      });
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* TOP META-BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="rounded-md border border-border p-2 hover:bg-muted text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              className="bg-transparent border-none text-xl font-bold tracking-tight text-foreground focus:outline-none focus:ring-0 w-full p-0 leading-tight"
            />
            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
              <span>Resume Editor</span>
              <span>•</span>
              <span className={`font-semibold ${
                saveStatus === "SAVED" ? "text-emerald-600 dark:text-emerald-500" :
                saveStatus === "SAVING" ? "text-amber-500" :
                "text-muted-foreground"
              }`}>
                {saveStatus === "SAVED" ? "All changes saved" : 
                 saveStatus === "SAVING" ? "Saving..." : "Unsaved changes"}
              </span>
            </div>
          </div>
        </div>

        {/* DOWNLOAD BUTTONS */}
        <div className="flex items-center gap-2">
          <a
            href={`/api/resumes/${id}/export?format=docx`}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-all"
            title="Download Word Document"
          >
            <Download className="h-3.5 w-3.5" />
            DOCX
          </a>
          <a
            href={`/api/resumes/${id}/export?format=pdf`}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow hover:opacity-90 transition-all"
            title="Download PDF"
          >
            <Download className="h-3.5 w-3.5" />
            PDF
          </a>
        </div>
      </div>

      {/* CORE SPLIT WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden min-h-0">
        
        {/* LEFT WORKSPACE: FORM EDITORS */}
        <div className="flex flex-col rounded-lg border border-border bg-card overflow-hidden">
          {/* TABS SELECTOR */}
          <div className="flex border-b border-border bg-muted/30 overflow-x-auto scrollbar-none shrink-0">
            {[
              { id: "personal", label: "Contact" },
              { id: "summary", label: "Objective" },
              { id: "experience", label: "Working" },
              { id: "education", label: "Education" },
              { id: "projects", label: "Projects" },
              { id: "skills", label: "Skills" },
              { id: "certifications", label: "Certs" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFormTab(tab.id as any)}
                className={`px-4 py-3 text-xs font-bold border-b-2 uppercase tracking-wider whitespace-nowrap transition-all ${
                  activeFormTab === tab.id
                    ? "border-primary text-foreground bg-background"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENTS (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* CONTACT DETAILS */}
            {activeFormTab === "personal" && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Contact & Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Profile Picture</label>
                    <div className="flex items-center gap-4 mt-1">
                      {content.personalInfo.profileImage ? (
                        <div className="relative w-16 h-16 rounded-full overflow-hidden border border-border group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={content.personalInfo.profileImage}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleContentChange((prev) => ({
                              ...prev,
                              personalInfo: { ...prev.personalInfo, profileImage: undefined }
                            }))}
                            className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer animate-in fade-in"
                            title="Remove Photo"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center border border-dashed border-border text-muted-foreground">
                          <Plus className="h-6 w-6" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              handleContentChange((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, profileImage: reader.result as string }
                              }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="text-xs text-muted-foreground file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:opacity-90 file:cursor-pointer"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
                    <input
                      type="text"
                      value={content.personalInfo.fullName}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, fullName: e.target.value }
                      }))}
                      placeholder="e.g. Jane Doe"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Email</label>
                    <input
                      type="email"
                      value={content.personalInfo.email}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, email: e.target.value }
                      }))}
                      placeholder="jane.doe@example.com"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Phone</label>
                    <input
                      type="text"
                      value={content.personalInfo.phone}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, phone: e.target.value }
                      }))}
                      placeholder="+1 (555) 012-3456"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Location</label>
                    <input
                      type="text"
                      value={content.personalInfo.location || ""}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, location: e.target.value }
                      }))}
                      placeholder="City, State / Country"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Website Portfolio</label>
                    <input
                      type="text"
                      value={content.personalInfo.website || ""}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, website: e.target.value }
                      }))}
                      placeholder="https://janedoe.com"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">LinkedIn Link</label>
                    <input
                      type="text"
                      value={content.personalInfo.linkedin || ""}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, linkedin: e.target.value }
                      }))}
                      placeholder="https://linkedin.com/in/janedoe"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">GitHub Link</label>
                    <input
                      type="text"
                      value={content.personalInfo.github || ""}
                      onChange={(e) => handleContentChange((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, github: e.target.value }
                      }))}
                      placeholder="https://github.com/janedoe"
                      className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SUMMARY EDITOR */}
            {activeFormTab === "summary" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Career Objective</h3>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Objective Text</label>
                  <textarea
                    rows={6}
                    value={content.summary || ""}
                    onChange={(e) => handleContentChange((prev) => ({ ...prev, summary: e.target.value }))}
                    placeholder="Write a clear career objective outlining your key skills, experiences, and what you aim to achieve in your next role."
                    className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none resize-y leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* EXPERIENCE EDITOR */}
            {activeFormTab === "experience" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Professional Working Experience</h3>
                  <button
                    onClick={addExperience}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:opacity-80"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Work
                  </button>
                </div>

                {content.workExperience.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No working experience entries yet. Click &apos;Add Work&apos; above.</p>
                ) : (
                  <div className="space-y-8">
                    {content.workExperience.map((exp, idx) => (
                      <div key={exp.id} className="p-4 border border-border rounded-lg bg-muted/10 relative space-y-4">
                        
                        {/* ITEM CONTROLS */}
                        <div className="absolute top-4 right-4 flex items-center gap-1.5">
                          <button
                            onClick={() => moveExperience(idx, "up")}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => moveExperience(idx, "down")}
                            disabled={idx === content.workExperience.length - 1}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteExperience(idx)}
                            className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* FORM CORE */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Company Name</label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateExperience(idx, "company", e.target.value)}
                              placeholder="e.g. Google"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Position / Job Title</label>
                            <input
                              type="text"
                              value={exp.position}
                              onChange={(e) => updateExperience(idx, "position", e.target.value)}
                              placeholder="e.g. Senior Software Engineer"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Location</label>
                            <input
                              type="text"
                              value={exp.location || ""}
                              onChange={(e) => updateExperience(idx, "location", e.target.value)}
                              placeholder="e.g. Mountain View, CA"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-muted-foreground uppercase">Start Date</label>
                              <input
                                type="text"
                                value={exp.startDate}
                                onChange={(e) => updateExperience(idx, "startDate", e.target.value)}
                                placeholder="June 2021"
                                className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-muted-foreground uppercase">End Date</label>
                              <input
                                type="text"
                                value={exp.endDate}
                                onChange={(e) => updateExperience(idx, "endDate", e.target.value)}
                                placeholder="Present"
                                className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* BULLET POINTS */}
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Key Achievements (STAR Method)</label>
                            <button
                              onClick={() => addExperienceBullet(idx)}
                              className="inline-flex items-center gap-0.5 text-xs text-primary font-semibold hover:opacity-80"
                            >
                              <Plus className="h-3 w-3" />
                              Add Bullet
                            </button>
                          </div>
                          <div className="space-y-2">
                            {exp.description.map((bullet, bulletIdx) => (
                              <div key={bulletIdx} className="flex gap-2 items-start">
                                <span className="text-xs font-bold text-muted-foreground mt-2 px-1">•</span>
                                <textarea
                                  rows={2}
                                  value={bullet}
                                  onChange={(e) => updateExperienceBullet(idx, bulletIdx, e.target.value)}
                                  placeholder="Action verb + quantified metric + end business results."
                                  className="flex-1 rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none resize-y"
                                />
                                <div className="flex flex-col gap-1.5 shrink-0 pt-0.5">
                                  <button
                                    onClick={() => openPolishModal(bullet, bulletIdx, exp.id, undefined)}
                                    className="p-1.5 rounded border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
                                    title="AI Polish with Gemini"
                                  >
                                    <Sparkles className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteExperienceBullet(idx, bulletIdx)}
                                    className="p-1.5 rounded border border-border bg-card text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-all"
                                    title="Delete Bullet"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* EDUCATION EDITOR */}
            {activeFormTab === "education" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Education Details</h3>
                  <button
                    onClick={addEducation}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:opacity-80"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Education
                  </button>
                </div>

                {content.education.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No education entries yet. Click &apos;Add Education&apos;.</p>
                ) : (
                  <div className="space-y-6">
                    {content.education.map((edu, idx) => (
                      <div key={edu.id} className="p-4 border border-border rounded-lg bg-muted/10 relative space-y-4">
                        
                        {/* ITEM CONTROLS */}
                        <div className="absolute top-4 right-4 flex items-center gap-1.5">
                          <button
                            onClick={() => moveEducation(idx, "up")}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => moveEducation(idx, "down")}
                            disabled={idx === content.education.length - 1}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteEducation(idx)}
                            className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* FORM CORE */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Institution / School</label>
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) => updateEducation(idx, "institution", e.target.value)}
                              placeholder="State University"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Degree / Qualification</label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => updateEducation(idx, "degree", e.target.value)}
                              placeholder="Bachelor of Science"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Field of Study</label>
                            <input
                              type="text"
                              value={edu.fieldOfStudy}
                              onChange={(e) => updateEducation(idx, "fieldOfStudy", e.target.value)}
                              placeholder="Computer Science"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">GPA (Optional)</label>
                            <input
                              type="text"
                              value={edu.gpa || ""}
                              onChange={(e) => updateEducation(idx, "gpa", e.target.value)}
                              placeholder="3.8/4.0"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Location</label>
                            <input
                              type="text"
                              value={edu.location || ""}
                              onChange={(e) => updateEducation(idx, "location", e.target.value)}
                              placeholder="Boston, MA"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-muted-foreground uppercase">Start Date</label>
                              <input
                                type="text"
                                value={edu.startDate}
                                onChange={(e) => updateEducation(idx, "startDate", e.target.value)}
                                placeholder="Sept 2017"
                                className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-bold text-muted-foreground uppercase">End Date</label>
                              <input
                                type="text"
                                value={edu.endDate}
                                onChange={(e) => updateEducation(idx, "endDate", e.target.value)}
                                placeholder="May 2021"
                                className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROJECTS EDITOR */}
            {activeFormTab === "projects" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Independent Projects</h3>
                  <button
                    onClick={addProject}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:opacity-80"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Project
                  </button>
                </div>

                {content.projects.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No project entries yet. Click &apos;Add Project&apos;.</p>
                ) : (
                  <div className="space-y-8">
                    {content.projects.map((proj, idx) => (
                      <div key={proj.id} className="p-4 border border-border rounded-lg bg-muted/10 relative space-y-4">
                        
                        {/* ITEM CONTROLS */}
                        <div className="absolute top-4 right-4 flex items-center gap-1.5">
                          <button
                            onClick={() => moveProject(idx, "up")}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => moveProject(idx, "down")}
                            disabled={idx === content.projects.length - 1}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30"
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProject(idx)}
                            className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* FORM CORE */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Project Name</label>
                            <input
                              type="text"
                              value={proj.name}
                              onChange={(e) => updateProject(idx, "name", e.target.value)}
                              placeholder="e.g. Portfolio Builder"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase">URL (Optional)</label>
                            <input
                              type="text"
                              value={proj.url || ""}
                              onChange={(e) => updateProject(idx, "url", e.target.value)}
                              placeholder="e.g. https://github.com/my-project"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Technologies Used (Comma-separated)</label>
                            <CommaSeparatedInput
                              value={proj.technologies || []}
                              onChange={(newTechs) => {
                                handleContentChange((prev) => {
                                  const updated = [...prev.projects];
                                  updated[idx] = { ...updated[idx], technologies: newTechs };
                                  return { ...prev, projects: updated };
                                });
                              }}
                              placeholder="e.g. Next.js, Prisma, Tailwind"
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Short Summary Description</label>
                            <input
                              type="text"
                              value={proj.description}
                              onChange={(e) => updateProject(idx, "description", e.target.value)}
                              placeholder="An interactive web application enabling users to construct resumes."
                              className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* HIGHLIGHT BULLETS */}
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-muted-foreground uppercase">Key Achievements / Highlights</label>
                            <button
                              onClick={() => addProjectHighlight(idx)}
                              className="inline-flex items-center gap-0.5 text-xs text-primary font-semibold hover:opacity-80"
                            >
                              <Plus className="h-3 w-3" />
                              Add Highlight
                            </button>
                          </div>
                          <div className="space-y-2">
                            {(proj.highlights || []).map((highlight, highlightIdx) => (
                              <div key={highlightIdx} className="flex gap-2 items-start">
                                <span className="text-xs font-bold text-muted-foreground mt-2 px-1">•</span>
                                <textarea
                                  rows={1}
                                  value={highlight}
                                  onChange={(e) => updateProjectHighlight(idx, highlightIdx, e.target.value)}
                                  placeholder="Action verb + specific feature built + outcome."
                                  className="flex-1 rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none resize-y"
                                />
                                <div className="flex flex-col gap-1.5 shrink-0 pt-0.5">
                                  <button
                                    onClick={() => openPolishModal(highlight, highlightIdx, undefined, proj.id)}
                                    className="p-1.5 rounded border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
                                    title="AI Polish with Gemini"
                                  >
                                    <Sparkles className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteProjectHighlight(idx, highlightIdx)}
                                    className="p-1.5 rounded border border-border bg-card text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-all"
                                    title="Delete Highlight"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SKILLS EDITOR */}
            {activeFormTab === "skills" && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Technical Skills Inventory</h3>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Skills (Comma-separated)</label>
                  <CommaSeparatedInput
                    rows={8}
                    value={content.skills}
                    onChange={(newSkills) => handleContentChange((prev) => ({
                      ...prev,
                      skills: newSkills
                    }))}
                    placeholder="TypeScript, React, Next.js, Node.js, Express, PostgreSQL, Git, Docker, RESTful APIs, Tailwind CSS"
                    className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none resize-y leading-relaxed"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Separate each tool, programming language, library, or soft skill with a comma. Recruiters search by exact terms.
                  </p>
                </div>
              </div>
            )}

            {/* CERTIFICATIONS EDITOR */}
            {activeFormTab === "certifications" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Certifications & Credentials</h3>
                  <button
                    onClick={addCertification}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:opacity-80"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Cert
                  </button>
                </div>

                {(!content.certifications || content.certifications.length === 0) ? (
                  <p className="text-sm text-muted-foreground text-center py-6">No certifications yet. Click &apos;Add Cert&apos;.</p>
                ) : (
                  <div className="space-y-4">
                    {content.certifications.map((cert, idx) => (
                      <div key={cert.id} className="p-4 border border-border rounded-lg bg-muted/10 relative grid grid-cols-1 md:grid-cols-3 gap-3">
                        <button
                          onClick={() => deleteCertification(idx)}
                          className="absolute top-4 right-4 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Certificate Name</label>
                          <input
                            type="text"
                            value={cert.name}
                            onChange={(e) => updateCertification(idx, "name", e.target.value)}
                            placeholder="AWS Certified Developer"
                            className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Issuer / Organization</label>
                          <input
                            type="text"
                            value={cert.issuer}
                            onChange={(e) => updateCertification(idx, "issuer", e.target.value)}
                            placeholder="Amazon Web Services"
                            className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Earned Date</label>
                          <input
                            type="text"
                            value={cert.date || ""}
                            onChange={(e) => updateCertification(idx, "date", e.target.value)}
                            placeholder="August 2024"
                            className="w-full rounded border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* RIGHT WORKSPACE: LIVE PREVIEW & ATS COMPARER */}
        <div className="flex flex-col rounded-lg border border-border bg-card overflow-hidden">
          {/* TABS */}
          <div className="flex border-b border-border bg-muted/30 shrink-0">
            <button
              onClick={() => setActivePreviewTab("preview")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold border-b-2 uppercase tracking-wider transition-all ${
                activePreviewTab === "preview"
                  ? "border-primary text-foreground bg-background"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="h-4 w-4" />
              Live Preview
            </button>
            <button
              onClick={() => setActivePreviewTab("ats")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold border-b-2 uppercase tracking-wider transition-all ${
                activePreviewTab === "ats"
                  ? "border-primary text-foreground bg-background"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileCheck className="h-4 w-4" />
              ATS Keyword Scan
            </button>
          </div>

          {/* TAB CONTENT */}
          <div className="flex-1 overflow-y-auto bg-muted/15 p-6">
            
            {/* 1. DOCUMENT PREVIEW (Styled as ATS single-column sheet) */}
            {activePreviewTab === "preview" && (
              <div className="mx-auto w-full max-w-[800px] border border-border bg-white text-slate-900 p-8 shadow-sm rounded min-h-[1050px] font-sans antialiased text-sm leading-relaxed select-text">
                
                {/* Personal Info Header */}
                {content.personalInfo.profileImage ? (
                  <div className="flex gap-6 items-start border-b border-slate-200 pb-4 mb-4 text-left">
                    <div className="shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={content.personalInfo.profileImage}
                        alt={content.personalInfo.fullName || "Profile"}
                        className="w-24 h-28 object-cover rounded border border-slate-200 shadow-sm"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h1 className="text-xl font-bold tracking-tight text-slate-900 uppercase">
                        {content.personalInfo.fullName || "Your Name"}
                      </h1>
                      {content.personalInfo.location && (
                        <p className="text-xs text-slate-700 mt-1">
                          {content.personalInfo.location}
                        </p>
                      )}
                      
                      {/* Contact Info Row */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600 mt-1.5 font-medium">
                        {content.personalInfo.email && <span>{content.personalInfo.email}</span>}
                        {content.personalInfo.phone && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span>{content.personalInfo.phone}</span>
                          </>
                        )}
                      </div>

                      {/* Links List with horizontal line divider above it */}
                      <div className="mt-2.5 pt-2 border-t border-slate-200 flex flex-col gap-1 text-[11px] text-slate-600 font-mono">
                        {content.personalInfo.linkedin && (
                          <div>
                            <span className="font-semibold font-sans text-slate-800 text-[10px]">Linkedin : </span>
                            <a href={content.personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-900">{content.personalInfo.linkedin}</a>
                          </div>
                        )}
                        {content.personalInfo.github && (
                          <div>
                            <span className="font-semibold font-sans text-slate-800 text-[10px]">Github: </span>
                            <a href={content.personalInfo.github} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-900">{content.personalInfo.github}</a>
                          </div>
                        )}
                        {content.personalInfo.website && (
                          <div>
                            <span className="font-semibold font-sans text-slate-800 text-[10px]">Portfolio: </span>
                            <a href={content.personalInfo.website} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-900">{content.personalInfo.website}</a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center border-b border-slate-200 pb-4 mb-4">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
                      {content.personalInfo.fullName || "Your Name"}
                    </h1>
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-1.5 font-medium">
                      {content.personalInfo.email && <span>{content.personalInfo.email}</span>}
                      {content.personalInfo.phone && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span>{content.personalInfo.phone}</span>
                        </>
                      )}
                      {content.personalInfo.location && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span>{content.personalInfo.location}</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1 font-mono">
                      {content.personalInfo.website && (
                        <span className="underline hover:text-slate-900">{content.personalInfo.website}</span>
                      )}
                      {content.personalInfo.linkedin && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="underline hover:text-slate-900">{content.personalInfo.linkedin}</span>
                        </>
                      )}
                      {content.personalInfo.github && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="underline hover:text-slate-900">{content.personalInfo.github}</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Career Objective */}
                {content.summary && (
                  <div className="mb-5">
                    <h2 className="text-xs font-bold tracking-wider text-slate-950 uppercase border-b border-slate-900 pb-0.5 mb-1.5">
                      Career Objective
                    </h2>
                    <p className="text-xs text-slate-700 leading-normal text-justify">
                      {content.summary}
                    </p>
                  </div>
                )}

                {/* Education */}
                {content.education.length > 0 && (
                  <div className="mb-5">
                    <h2 className="text-xs font-bold tracking-wider text-slate-950 uppercase border-b border-slate-900 pb-0.5 mb-2.5">
                      Education
                    </h2>
                    <div className="space-y-2">
                      {content.education.map((edu) => (
                        <div key={edu.id} className="flex items-baseline justify-between text-xs text-slate-700">
                          <div>
                            <span className="font-bold text-slate-950">{edu.degree} in {edu.fieldOfStudy}</span>
                            <span className="text-slate-500"> — {edu.institution}</span>
                            {edu.gpa && <span className="text-[10px] font-semibold text-slate-500 ml-1.5">(GPA: {edu.gpa})</span>}
                          </div>
                          <div className="text-slate-600 font-semibold text-right">
                            <span>{edu.startDate} – {edu.endDate}</span>
                            {edu.location && <span className="font-normal block text-[10px] text-slate-500">{edu.location}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Working Experience */}
                {content.workExperience.length > 0 && (
                  <div className="mb-5">
                    <h2 className="text-xs font-bold tracking-wider text-slate-950 uppercase border-b border-slate-900 pb-0.5 mb-2.5">
                      Working Experience
                    </h2>
                    <div className="space-y-4">
                      {content.workExperience.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex items-baseline justify-between text-xs font-bold text-slate-950">
                            <div>
                              <span>{exp.position}</span>
                              <span className="font-normal text-slate-600"> | </span>
                              <span className="font-semibold text-slate-800">{exp.company}</span>
                            </div>
                            <div className="font-semibold text-slate-600 text-right">
                              <span>{exp.startDate} – {exp.endDate}</span>
                              {exp.location && <span className="font-normal block text-[10px] text-slate-500">{exp.location}</span>}
                            </div>
                          </div>
                          <ul className="list-disc list-outside pl-4 space-y-0.5 text-xs text-slate-700 mt-1">
                            {exp.description.map((bullet, bIdx) => (
                              <li key={bIdx} className="leading-normal text-justify">
                                {bullet || "[Empty Bullet Point]"}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {content.projects.length > 0 && (
                  <div className="mb-5">
                    <h2 className="text-xs font-bold tracking-wider text-slate-950 uppercase border-b border-slate-900 pb-0.5 mb-2.5">
                      Key Projects
                    </h2>
                    <div className="space-y-3">
                      {content.projects.map((proj) => (
                        <div key={proj.id}>
                          <div className="flex items-baseline justify-between text-xs font-bold text-slate-950">
                            <div>
                              <span>{proj.name}</span>
                            </div>
                            {proj.url && <span className="text-[10px] font-mono font-normal text-slate-400 underline">{proj.url}</span>}
                          </div>
                          {proj.description && <p className="text-[11px] text-slate-600 italic mt-0.5">{proj.description}</p>}
                          <ul className="list-disc list-outside pl-4 space-y-0.5 text-xs text-slate-700 mt-1">
                            {(proj.highlights || []).map((highlight, hIdx) => (
                              <li key={hIdx} className="leading-normal text-justify">
                                {highlight}
                              </li>
                            ))}
                            {proj.technologies && proj.technologies.length > 0 && (
                              <li className="leading-normal text-justify">
                                <span className="font-bold">Technologies Used: </span>
                                {proj.technologies.join(", ")}
                              </li>
                            )}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {content.skills.length > 0 && (
                  <div className="mb-5">
                    <h2 className="text-xs font-bold tracking-wider text-slate-950 uppercase border-b border-slate-900 pb-0.5 mb-1.5">
                      Technical Skills
                    </h2>
                    <p className="text-xs text-slate-700 leading-normal">
                      <span className="font-bold text-slate-900">Keywords: </span>
                      {content.skills.join(", ")}
                    </p>
                  </div>
                )}

                {/* Certifications */}
                {content.certifications && content.certifications.length > 0 && (
                  <div>
                    <h2 className="text-xs font-bold tracking-wider text-slate-950 uppercase border-b border-slate-900 pb-0.5 mb-2">
                      Certifications
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-1 gap-x-4 text-xs text-slate-700">
                      {content.certifications.map((cert) => (
                        <div key={cert.id} className="flex justify-between items-baseline">
                          <span>
                            <span className="font-bold text-slate-950">{cert.name}</span>
                            <span className="text-slate-500"> ({cert.issuer})</span>
                          </span>
                          <span className="text-slate-500 text-[10px] font-semibold">{cert.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* 2. ATS KEYWORD SCAN */}
            {activePreviewTab === "ats" && (
              <div className="space-y-6">
                
                {/* JD Input */}
                <div className="rounded-lg border border-border bg-card p-4 space-y-3">
                  <h4 className="font-bold text-sm">Audit Against Job Description</h4>
                  <p className="text-xs text-muted-foreground">
                    Paste the target job description to match keywords, verify core skill metrics, and receive optimized bullet-point suggestions.
                  </p>
                  <textarea
                    rows={5}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job posting, key duties, and technology requirements here..."
                    className="w-full rounded border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none resize-y"
                  />
                  <button
                    onClick={runAtsScan}
                    disabled={scanning || !jobDescription.trim()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded bg-primary py-2 text-xs font-semibold text-primary-foreground shadow hover:opacity-90 disabled:opacity-50"
                  >
                    {scanning ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        Scanning Resume via Gemini AI...
                      </>
                    ) : (
                      <>
                        <Search className="h-3.5 w-3.5" />
                        Analyze ATS Match
                      </>
                    )}
                  </button>
                </div>

                {atsError && (
                  <div className="rounded border border-destructive/20 bg-destructive/10 p-4 text-xs text-destructive flex gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{atsError}</span>
                  </div>
                )}

                {/* Scan Results */}
                {atsReport && (
                  <div className="space-y-5">
                    
                    {/* Score circle */}
                    <div className="rounded-lg border border-border bg-card p-5 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h5 className="font-bold text-sm">ATS Relevance Score</h5>
                        <p className="text-xs text-muted-foreground">Estimated match criteria based on skills, roles, and verbs.</p>
                      </div>
                      <div className="relative flex items-center justify-center shrink-0">
                        {/* Circular Progress SVG */}
                        <svg className="w-16 h-16 transform -rotate-90">
                          <circle cx="32" cy="32" r="28" fill="transparent" stroke="var(--border)" strokeWidth="4" />
                          <circle 
                            cx="32" 
                            cy="32" 
                            r="28" 
                            fill="transparent" 
                            stroke={
                              atsReport.score >= 75 ? "rgb(16, 185, 129)" : 
                              atsReport.score >= 50 ? "rgb(245, 158, 11)" : 
                              "rgb(239, 68, 68)"
                            } 
                            strokeWidth="4" 
                            strokeDasharray={2 * Math.PI * 28}
                            strokeDashoffset={2 * Math.PI * 28 * (1 - atsReport.score / 100)}
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <span className="absolute text-sm font-extrabold">{atsReport.score}%</span>
                      </div>
                    </div>

                    {/* Keywords mapping */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Matching */}
                      <div className="rounded-lg border border-border bg-card p-4 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-500">
                          <Check className="h-4 w-4" />
                          <span>Matching Keywords ({atsReport.matchingKeywords.length})</span>
                        </div>
                        {atsReport.matchingKeywords.length === 0 ? (
                          <p className="text-xs text-muted-foreground">None identified.</p>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {atsReport.matchingKeywords.map((kw) => (
                              <span key={kw} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Missing */}
                      <div className="rounded-lg border border-border bg-card p-4 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-500">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Missing Keywords ({atsReport.missingKeywords.length})</span>
                        </div>
                        {atsReport.missingKeywords.length === 0 ? (
                          <p className="text-xs text-muted-foreground">None identified. Excellent coverage!</p>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {atsReport.missingKeywords.map((kw) => (
                              <span key={kw} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Red Flags & Structural warnings */}
                    {(atsReport.redFlags.length > 0 || atsReport.structuralWarnings.length > 0) && (
                      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
                        <h5 className="font-bold text-xs text-muted-foreground uppercase tracking-wider">Format & Design Flags</h5>
                        
                        {atsReport.redFlags.map((flag, fIdx) => (
                          <div key={`rf-${fIdx}`} className="flex gap-2 items-start text-xs text-muted-foreground">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                            <span>{flag}</span>
                          </div>
                        ))}

                        {atsReport.structuralWarnings.map((warning, wIdx) => (
                          <div key={`sw-${wIdx}`} className="flex gap-2 items-start text-xs text-muted-foreground">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                            <span>{warning}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Suggested Bullet improvements */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Relevance Optimizations</h5>
                      
                      {atsReport.bulletPointSuggestions.length === 0 ? (
                        <p className="text-xs text-muted-foreground italic">No bullet suggestions. Experience aligns cleanly with targets!</p>
                      ) : (
                        <div className="space-y-4">
                          {atsReport.bulletPointSuggestions.map((sug, sIdx) => (
                            <div key={`sug-${sIdx}`} className="rounded-lg border border-border bg-card p-4 space-y-2.5">
                              <div className="text-[11px] font-mono text-muted-foreground line-clamp-2">
                                <span className="font-bold">Original: </span>
                                &quot;{sug.originalText}&quot;
                              </div>
                              <div className="text-xs font-semibold text-foreground bg-primary/5 border border-primary/10 rounded p-2 text-justify leading-relaxed">
                                <span className="font-bold text-primary">Suggested: </span>
                                &quot;{sug.suggestedText}&quot;
                              </div>
                              <p className="text-[10px] text-muted-foreground leading-normal">{sug.reason}</p>
                              
                              <button
                                onClick={() => applyAtsSuggestedBullet(sug.originalText, sug.suggestedText)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:opacity-85"
                              >
                                <Check className="h-3 w-3" />
                                Apply to Resume
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>

      {/* MODAL: AI BULLET POLISHER */}
      {polishOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPolishOpen(false)} />
          <div className="relative w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
            <button
              onClick={() => setPolishOpen(false)}
              className="absolute top-4 right-4 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            
            <div className="space-y-1 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" />
                AI Bullet improver
              </h3>
              <p className="text-xs text-muted-foreground">Transforms simple descriptions into STAR-method achievements.</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Original */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Original Bullet Text</label>
                <div className="p-2.5 rounded border border-border bg-muted/20 text-xs italic text-muted-foreground leading-normal">
                  &quot;{polishOriginalText || "[Empty]"}&quot;
                </div>
              </div>

              {/* Context inputs */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Target Skill / Keywords Context (Optional)</label>
                <input
                  type="text"
                  value={polishContext}
                  onChange={(e) => setPolishContext(e.target.value)}
                  placeholder="e.g. AWS, scalability, query optimization"
                  className="w-full rounded border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none"
                />
              </div>

              {/* Polish Trigger */}
              <button
                onClick={runPolish}
                disabled={polishing || !polishOriginalText.trim()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded bg-primary py-2 text-xs font-semibold text-primary-foreground shadow hover:opacity-90 disabled:opacity-50"
              >
                {polishing ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Polishing with Gemini AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Optimize with AI
                  </>
                )}
              </button>

              {/* Result output */}
              {polishResult && (
                <div className="space-y-4 pt-3 border-t border-border">
                  
                  {/* Improved text */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-primary uppercase">Optimized Result</label>
                    <div className="p-3 rounded border border-primary/10 bg-primary/5 text-xs text-foreground font-semibold leading-relaxed text-justify">
                      &quot;{polishResult.improvedText}&quot;
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase">Auditing Rationale</label>
                    <p className="text-xs text-muted-foreground leading-normal">{polishResult.explanation}</p>
                  </div>

                  {/* Verbs and metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-bold text-muted-foreground uppercase block">Action Verbs Used</span>
                      <div className="flex flex-wrap gap-1">
                        {polishResult.actionVerbsUsed.map((v: string) => (
                          <span key={v} className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-secondary text-foreground">
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-bold text-muted-foreground uppercase block">Suggested Metrics</span>
                      <div className="flex flex-wrap gap-1">
                        {polishResult.metricsSuggested.map((m: string) => (
                          <span key={m} className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/10">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4 shrink-0">
              <button
                type="button"
                onClick={() => setPolishOpen(false)}
                className="rounded border border-border px-4 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyPolishedBullet}
                disabled={!polishResult}
                className="rounded bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
              >
                Apply Change
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
