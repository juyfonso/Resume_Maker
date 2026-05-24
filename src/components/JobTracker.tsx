"use client";

import React, { useState } from "react";
import { 
  Plus, 
  MapPin, 
  DollarSign, 
  Link2, 
  FileText, 
  Calendar, 
  X, 
  Trash2, 
  Sparkles, 
  Send,
  Loader2,
  ExternalLink,
  ChevronRight,
  ClipboardCheck,
  CheckCircle2,
  ArrowRightLeft
} from "lucide-react";
import { JobApplicationData, JobStatus, ResumeData } from "../types/resume";

const STAGES: { id: JobStatus; label: string; colorClass: string }[] = [
  { id: "WISHLIST", label: "Wishlist", colorClass: "border-slate-300 dark:border-slate-800" },
  { id: "APPLIED", label: "Applied", colorClass: "border-blue-300 dark:border-blue-900/50" },
  { id: "INTERVIEWING", label: "Interviewing", colorClass: "border-amber-300 dark:border-amber-900/50" },
  { id: "OFFERED", label: "Offered", colorClass: "border-emerald-300 dark:border-emerald-900/50" },
  { id: "REJECTED", label: "Rejected", colorClass: "border-rose-300 dark:border-rose-900/50" }
];

interface JobTrackerProps {
  initialApplications: JobApplicationData[];
  resumes: ResumeData[];
}

export const JobTracker: React.FC<JobTrackerProps> = ({ 
  initialApplications, 
  resumes 
}) => {
  const [applications, setApplications] = useState<JobApplicationData[]>(initialApplications);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeCard, setActiveCard] = useState<JobApplicationData | null>(null);
  
  // New App Form State
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [salary, setSalary] = useState("");
  const [status, setStatus] = useState<JobStatus>("WISHLIST");
  const [resumeId, setResumeId] = useState("");
  const [notes, setNotes] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // AI Modal States
  const [aiType, setAiType] = useState<"COVER_LETTER" | "OUTREACH" | null>(null);
  const [outreachType, setOutreachType] = useState<"COLD_EMAIL" | "LINKEDIN_MESSAGE">("COLD_EMAIL");
  const [aiResult, setAiResult] = useState<any | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !title.trim()) return;

    setFormLoading(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          title,
          url: url || null,
          salary: salary || null,
          status,
          resumeId: resumeId || null,
          notes: notes || null,
          interviewDate: interviewDate || null
        }),
      });

      if (res.ok) {
        const newApp = await res.json();
        setApplications([newApp, ...applications]);
        
        // Reset form
        setCompany("");
        setTitle("");
        setUrl("");
        setSalary("");
        setStatus("WISHLIST");
        setResumeId("");
        setNotes("");
        setInterviewDate("");
        setIsAddModalOpen(false);
      } else {
        alert("Failed to add job application");
      }
    } catch (err) {
      console.error(err);
      alert("Error adding application");
    } finally {
      setFormLoading(false);
    }
  };

  const handleStatusChange = async (appId: string, nextStatus: JobStatus) => {
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        const updated = await res.json();
        setApplications(applications.map(a => a.id === appId ? updated : a));
        if (activeCard && activeCard.id === appId) {
          setActiveCard(updated);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    if (!confirm("Are you sure you want to delete this job application tracker?")) return;

    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setApplications(applications.filter(a => a.id !== appId));
        setActiveCard(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // AI OPERATIONS: COVER LETTER / OUTREACH
  // ----------------------------------------------------
  const handleGenerateAiCoverLetter = async () => {
    if (!activeCard) return;
    const linkedResume = resumes.find(r => r.id === activeCard.resumeId);
    if (!linkedResume) {
      alert("Please link a resume to this application first to let Gemini read your profile details.");
      return;
    }

    setAiType("COVER_LETTER");
    setAiLoading(true);
    setAiResult(null);

    const context = `Target Job Title: ${activeCard.title} at ${activeCard.company}.\nNotes/Job details: ${activeCard.notes || "Not specified."}`;

    try {
      const res = await fetch("/api/ai/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: linkedResume.content,
          jobDescription: context
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiResult(data);
      } else {
        alert("Failed to generate cover letter.");
      }
    } catch (err) {
      console.error(err);
      alert("Error contacting AI services.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateAiOutreach = async () => {
    if (!activeCard) return;
    const linkedResume = resumes.find(r => r.id === activeCard.resumeId);
    if (!linkedResume) {
      alert("Please link a resume to this application first to let Gemini read your profile details.");
      return;
    }

    setAiType("OUTREACH");
    setAiLoading(true);
    setAiResult(null);

    const context = `Target Job Title: ${activeCard.title} at ${activeCard.company}.\nNotes/Job details: ${activeCard.notes || "Not specified."}`;

    try {
      const res = await fetch("/api/ai/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: linkedResume.content,
          type: outreachType,
          jobContext: context
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiResult(data);
      } else {
        alert("Failed to generate outreach template.");
      }
    } catch (err) {
      console.error(err);
      alert("Error contacting AI services.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveCoverLetter = async () => {
    if (!activeCard || !aiResult || aiType !== "COVER_LETTER") return;

    try {
      const formattedCoverLetter = `Subject: ${aiResult.subject || ""}\n\n${aiResult.salutation}\n\n${aiResult.body.join("\n\n")}\n\n${aiResult.signOff}`;
      const res = await fetch(`/api/applications/${activeCard.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverLetter: formattedCoverLetter }),
      });

      if (res.ok) {
        const updated = await res.json();
        setApplications(applications.map(a => a.id === activeCard.id ? updated : a));
        setActiveCard(updated);
        setAiType(null);
        alert("Cover letter saved successfully to application notes!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      {/* HEADER BAR */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Application Kanban Board</h1>
          <p className="text-muted-foreground text-sm">Visualize your application lifecycle stages.</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow hover:opacity-90 transition-all"
        >
          <Plus className="h-4 w-4" />
          Add Job
        </button>
      </div>

      {/* KANBAN BOARD */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-y-auto lg:overflow-y-hidden select-none pb-4">
        {STAGES.map((stage) => {
          const stageApps = applications.filter((app) => app.status === stage.id);
          return (
            <div key={stage.id} className="flex flex-col h-full rounded-lg bg-card/45 border border-border p-3 space-y-3 min-h-[350px] lg:min-h-0 overflow-hidden">
              {/* STAGE HEADER */}
              <div className="flex items-center justify-between border-b border-border pb-2 shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground">{stage.label}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  {stageApps.length}
                </span>
              </div>

              {/* CARD CONTAINER (Scrollable inside stage) */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 select-text">
                {stageApps.map((app) => (
                  <div
                    key={app.id}
                    onClick={() => setActiveCard(app)}
                    className={`rounded-lg border border-border bg-card p-4 hover:border-muted-foreground/40 transition-all cursor-pointer shadow-sm relative group`}
                  >
                    <h3 className="font-bold text-sm text-foreground truncate group-hover:text-primary transition-all">
                      {app.title}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">{app.company}</p>
                    
                    {app.salary && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-2 font-mono">
                        <DollarSign className="h-3 w-3 shrink-0" />
                        <span>{app.salary}</span>
                      </div>
                    )}

                    {app.interviewDate && (
                      <div className="flex items-center gap-1.5 text-[10px] text-amber-600 dark:text-amber-500 mt-1">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>{new Date(app.interviewDate).toLocaleDateString()}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-border/60 pt-2 mt-3 text-[10px] text-muted-foreground">
                      <span className="truncate max-w-[100px]">
                        {resumes.find(r => r.id === app.resumeId)?.title || "No resume linked"}
                      </span>
                      
                      {/* FAST SHIFT DROP-DOWN (to avoid drag-and-drop complexity on mobile) */}
                      <select
                        value={app.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleStatusChange(app.id, e.target.value as JobStatus)}
                        className="bg-transparent border-none text-[10px] text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none max-w-[70px] select-none text-right font-semibold"
                      >
                        {STAGES.map(s => (
                          <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}

                {stageApps.length === 0 && (
                  <p className="text-[10px] text-muted-foreground text-center py-8">Drag or move jobs here.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL: ADD APPLICATION */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
          <div className="relative w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <form onSubmit={handleCreateApplication} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold">Add Job Application</h3>
                <p className="text-xs text-muted-foreground">Document application steps to organize your pipeline.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Job Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Frontend Engineer"
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Company Name *</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status / Stage</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as JobStatus)}
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Salary (Optional)</label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. $120k - $140k"
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Interview Date</label>
                  <input
                    type="date"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Linked Resume</label>
                  <select
                    value={resumeId}
                    onChange={(e) => setResumeId(e.target.value)}
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                  >
                    <option value="">-- Select Resume --</option>
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Posting URL</label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://company.com/careers/job"
                    className="w-full rounded border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Notes / Description Keywords</label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Paste job details, tech stack, or requirements context here..."
                    className="w-full rounded border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none resize-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded border border-border px-4 py-2 text-xs font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="rounded bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {formLoading ? "Adding..." : "Add Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CARD DETAILS & AI ACTIONS */}
      {activeCard && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setActiveCard(null)} />
          <div className="relative w-full max-w-2xl rounded-lg border border-border bg-card p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
            <button
              onClick={() => setActiveCard(null)}
              className="absolute top-4 right-4 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            
            {/* Core details */}
            <div className="space-y-1 border-b border-border pb-4 mb-4 shrink-0">
              <span className={`text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded ${
                activeCard.status === "WISHLIST" ? "bg-muted text-muted-foreground" :
                activeCard.status === "APPLIED" ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" :
                activeCard.status === "INTERVIEWING" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" :
                activeCard.status === "OFFERED" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" :
                "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300"
              }`}>
                {activeCard.status}
              </span>
              <h2 className="text-lg font-bold leading-tight">{activeCard.title}</h2>
              <p className="text-xs text-muted-foreground">{activeCard.company}</p>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto space-y-5 pr-1 select-text">
              <div className="grid grid-cols-2 gap-4 text-xs">
                {activeCard.salary && (
                  <div className="space-y-1">
                    <span className="font-bold text-muted-foreground uppercase text-[9px] tracking-wider block">Compensation</span>
                    <span className="font-semibold">{activeCard.salary}</span>
                  </div>
                )}
                {activeCard.interviewDate && (
                  <div className="space-y-1">
                    <span className="font-bold text-muted-foreground uppercase text-[9px] tracking-wider block">Interview Date</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-500">
                      {new Date(activeCard.interviewDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {activeCard.url && (
                  <div className="space-y-1 col-span-2">
                    <span className="font-bold text-muted-foreground uppercase text-[9px] tracking-wider block">Job Posting Link</span>
                    <a 
                      href={activeCard.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      View Post
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                <div className="space-y-1 col-span-2">
                  <span className="font-bold text-muted-foreground uppercase text-[9px] tracking-wider block">Linked Profile Resume</span>
                  <span className="font-semibold">
                    {resumes.find(r => r.id === activeCard.resumeId)?.title || "No resume linked (Select in edit)"}
                  </span>
                </div>
              </div>

              {activeCard.notes && (
                <div className="space-y-1.5 border-t border-border pt-4">
                  <span className="font-bold text-muted-foreground uppercase text-[9px] tracking-wider block">Notes & Context</span>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">{activeCard.notes}</p>
                </div>
              )}

              {activeCard.coverLetter && (
                <div className="space-y-1.5 border-t border-border pt-4">
                  <span className="font-bold text-muted-foreground uppercase text-[9px] tracking-wider block">Tailored Cover Letter</span>
                  <div className="p-3 rounded border border-border bg-muted/20 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap font-mono select-all">
                    {activeCard.coverLetter}
                  </div>
                </div>
              )}
            </div>

            {/* Actions panel */}
            <div className="flex flex-wrap items-center justify-between border-t border-border pt-4 mt-4 gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleGenerateAiCoverLetter}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-semibold hover:bg-muted text-foreground transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  AI Cover Letter
                </button>
                
                <div className="flex items-center border border-border rounded-md overflow-hidden bg-card h-9">
                  <button
                    onClick={handleGenerateAiOutreach}
                    className="inline-flex items-center gap-1.5 px-3 text-xs font-semibold hover:bg-muted text-foreground h-full transition-all border-r border-border"
                  >
                    <Send className="h-3.5 w-3.5 text-primary" />
                    AI Outreach
                  </button>
                  <select
                    value={outreachType}
                    onChange={(e) => setOutreachType(e.target.value as any)}
                    className="bg-transparent border-none text-[10px] text-muted-foreground px-2 focus:outline-none cursor-pointer font-semibold h-full"
                  >
                    <option value="COLD_EMAIL">Email</option>
                    <option value="LINKEDIN_MESSAGE">LinkedIn</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => handleDeleteApplication(activeCard.id)}
                className="inline-flex h-9 items-center justify-center rounded border border-border p-2.5 hover:border-destructive/40 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                title="Delete Application"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* OVERLAY: AI COWRITING SCREEN */}
      {aiType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAiType(null)} />
          <div className="relative w-full max-w-xl rounded-lg border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[85vh] flex flex-col">
            <button
              onClick={() => setAiType(null)}
              className="absolute top-4 right-4 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            
            <div className="space-y-1 mb-4 shrink-0">
              <h3 className="text-lg font-bold flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" />
                {aiType === "COVER_LETTER" ? "AI Cover Letter Composer" : "AI Outreach Outreach Composer"}
              </h3>
              <p className="text-xs text-muted-foreground">Tailored leveraging linked resume credentials.</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 border border-border rounded bg-muted/10 flex flex-col items-center justify-center min-h-[250px]">
              {aiLoading && (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <p className="text-xs text-muted-foreground font-semibold">Gemini co-writing is drafting the text...</p>
                </div>
              )}

              {aiResult && aiType === "COVER_LETTER" && (
                <div className="text-xs text-foreground space-y-4 w-full select-all font-mono leading-relaxed text-justify">
                  {aiResult.subject && (
                    <div className="font-bold border-b border-border pb-2">
                      <span className="text-muted-foreground">Subject:</span> {aiResult.subject}
                    </div>
                  )}
                  <p className="font-bold">{aiResult.salutation}</p>
                  {aiResult.body.map((p: string, pIdx: number) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                  <p className="whitespace-pre-line font-semibold mt-4">{aiResult.signOff}</p>
                </div>
              )}

              {aiResult && aiType === "OUTREACH" && (
                <div className="text-xs text-foreground space-y-4 w-full select-all font-mono leading-relaxed text-justify">
                  {aiResult.subject && (
                    <div className="font-bold border-b border-border pb-2">
                      <span className="text-muted-foreground">Subject:</span> {aiResult.subject}
                    </div>
                  )}
                  <p className="whitespace-pre-line">{aiResult.message}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4 shrink-0">
              <button
                type="button"
                onClick={() => setAiType(null)}
                className="rounded border border-border px-4 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                Close
              </button>
              {aiType === "COVER_LETTER" && aiResult && (
                <button
                  type="button"
                  onClick={handleSaveCoverLetter}
                  className="rounded bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 flex items-center gap-1.5"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  Save to Job notes
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
