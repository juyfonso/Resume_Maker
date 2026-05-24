"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  FileText, 
  Trash2, 
  Edit3, 
  Download, 
  Briefcase, 
  Calendar,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
  X
} from "lucide-react";
import { ResumeData, JobApplicationData } from "../types/resume";

interface DashboardContentProps {
  initialResumes: ResumeData[];
  initialApplications: JobApplicationData[];
}

export const DashboardContent: React.FC<DashboardContentProps> = ({ 
  initialResumes, 
  initialApplications 
}) => {
  const router = useRouter();
  const [resumes, setResumes] = useState<ResumeData[]>(initialResumes);
  const [applications, setApplications] = useState<JobApplicationData[]>(initialApplications);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Stats calculation
  const activeApps = applications.filter(app => app.status !== "REJECTED" && app.status !== "OFFERED");
  const interviewingApps = applications.filter(app => app.status === "INTERVIEWING");
  const offersCount = applications.filter(app => app.status === "OFFERED").length;

  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });

      if (res.ok) {
        const data = await res.json();
        setIsModalOpen(false);
        setNewTitle("");
        router.push(`/builder/${data.id}`);
      } else {
        alert("Failed to create resume");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteResume = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume? All linked data will remain, but the document will be gone.")) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/resumes/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setResumes(resumes.filter(r => r.id !== id));
      } else {
        alert("Failed to delete resume");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome to your Job Suite</h1>
          <p className="text-muted-foreground text-sm">Manage your resumes and track your recruitment pipeline.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow hover:opacity-90 transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Create Resume
        </button>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 text-muted-foreground text-sm font-medium mb-3">
            <FileText className="h-4 w-4" />
            <span>Total Resumes</span>
          </div>
          <p className="text-2xl font-bold">{resumes.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 text-muted-foreground text-sm font-medium mb-3">
            <Briefcase className="h-4 w-4" />
            <span>Active Applications</span>
          </div>
          <p className="text-2xl font-bold">{activeApps.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 text-muted-foreground text-sm font-medium mb-3">
            <Calendar className="h-4 w-4" />
            <span>Interviews Scheduled</span>
          </div>
          <p className="text-2xl font-bold">{interviewingApps.length}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-500 text-sm font-medium mb-3">
            <Layers className="h-4 w-4" />
            <span>Offers Received</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-500">{offersCount}</p>
        </div>
      </div>

      {/* DUAL SECTIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* RESUMES LIST (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold tracking-tight">Your Resumes</h2>
          {resumes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border p-12 text-center bg-card">
              <FileText className="h-10 w-10 text-muted-foreground/60 mb-4" />
              <h3 className="font-bold mb-1">No resumes created yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs mb-6">
                Start by creating your first resume. We'll enforce ATS-friendly rules as you type.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Create Resume
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resumes.map((resume) => (
                <div key={resume.id} className="group relative rounded-lg border border-border bg-card p-5 hover:border-muted-foreground/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold truncate text-base leading-tight group-hover:text-primary transition-all">
                        {resume.title}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground mb-6">
                      Updated {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-border mt-auto">
                    <Link
                      href={`/builder/${resume.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded border border-border py-1.5 text-xs font-semibold hover:bg-muted transition-all"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    
                    <a
                      href={`/api/resumes/${resume.id}/export?format=pdf`}
                      className="inline-flex items-center justify-center rounded border border-border p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                      title="Download PDF"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>

                    <button
                      onClick={() => handleDeleteResume(resume.id)}
                      disabled={deletingId === resume.id}
                      className="inline-flex items-center justify-center rounded border border-border p-1.5 hover:border-destructive/40 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all disabled:opacity-40"
                      title="Delete Resume"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PIPELINE OVERVIEW (1/3 width) */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight">Recent Applications</h2>
          {applications.length === 0 ? (
            <div className="rounded-lg border border-border p-6 text-center bg-card">
              <Briefcase className="h-8 w-8 text-muted-foreground/60 mx-auto mb-3" />
              <h4 className="font-bold text-sm mb-1">Applications tracker is empty</h4>
              <p className="text-xs text-muted-foreground mb-4">
                Organize your jobs using the visual Kanban board.
              </p>
              <Link
                href="/tracker"
                className="inline-flex items-center justify-center rounded border border-border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                Go to Tracker
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.slice(0, 4).map((app) => (
                <div key={app.id} className="rounded-lg border border-border p-4 bg-card flex flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm truncate max-w-[150px]">{app.title}</h4>
                      <p className="text-xs text-muted-foreground truncate max-w-[150px]">{app.company}</p>
                    </div>
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                      app.status === "WISHLIST" ? "bg-muted text-muted-foreground" :
                      app.status === "APPLIED" ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" :
                      app.status === "INTERVIEWING" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" :
                      app.status === "OFFERED" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" :
                      "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300"
                    }`}>
                      {app.status}
                    </span>
                  </div>
                  {app.interviewDate && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-500">
                      <Calendar className="h-3 w-3" />
                      <span>Interview: {new Date(app.interviewDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              ))}
              <Link
                href="/tracker"
                className="flex items-center justify-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground py-2 border border-border rounded hover:bg-muted transition-all"
              >
                Manage Pipeline
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* CREATE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <form onSubmit={handleCreateResume} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold">New Resume</h3>
                <p className="text-sm text-muted-foreground">Give your resume a name to get started.</p>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="title" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Resume Title
                </label>
                <input
                  type="text"
                  id="title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Software Engineer Resume"
                  className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
