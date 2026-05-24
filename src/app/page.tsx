import Link from "next/link";
import { 
  FileText, 
  CheckCircle2, 
  FileCheck, 
  KanbanSquare, 
  GraduationCap, 
  Sparkles,
  ArrowRight,
  ShieldCheck
} from "lucide-react";

export default function Home() {
  const features = [
    {
      title: "ATS-Optimized Architecture",
      description: "Strict single-column layout, standard headings, and system typography ensuring high parser readability.",
      icon: FileCheck
    },
    {
      title: "Dual Format Export",
      description: "Download fully compliant .docx (Word) files and text-selectable vector .pdf documents.",
      icon: FileText
    },
    {
      title: "AI Keyword Optimizer",
      description: "Paste a target job description and automatically audit your resume content against it in real time.",
      icon: Sparkles
    },
    {
      title: "Application Kanban Board",
      description: "Track your job hunt from wishlist to final offer with customized resume attachments and notes.",
      icon: KanbanSquare
    },
    {
      title: "AI Interview Prep Coach",
      description: "Practice answering questions tailored to your experiences and the target job with live AI feedback.",
      icon: GraduationCap
    },
    {
      title: "Zero-Cost Execution",
      description: "Powered by the Google AI Studio Gemini API Free Tier—meaning high-quality utilities without subscription fees.",
      icon: ShieldCheck
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* HEADER NAVBAR */}
      <header className="flex h-16 items-center justify-between border-b border-border px-6 md:px-12 bg-card">
        <div className="flex items-center gap-2 font-bold tracking-tight text-lg">
          <FileCheck className="h-5 w-5" />
          <span>ATS Resume Suite</span>
        </div>
        <Link 
          href="/dashboard" 
          className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/95 transition-all"
        >
          Open Dashboard
        </Link>
      </header>

      {/* HERO SECTION */}
      <main className="flex-1">
        <section className="py-20 md:py-28 px-6 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-muted-foreground bg-card mb-6">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>100% Free & Compliant with Recruiter Parsers</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
            Build Resumes That Get Parsed. <br/>
            Track Jobs That Get Landed.
          </h1>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            A minimalist, high-grade workspace helping you structure ATS-friendly resumes, optimize keywords using Gemini AI, track applications, and practice mock interviews.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/dashboard" 
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow hover:opacity-90 transition-all"
            >
              Start Building Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a 
              href="#features" 
              className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-all"
            >
              Explore Features
            </a>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section id="features" className="py-16 md:py-24 border-t border-border bg-card">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">Complete Suite for Job Seekers</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                No complex layouts or graphics that block parsers. Just pure content matching recruiters' criteria.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="rounded-lg border border-border p-6 bg-background">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-foreground mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">{feat.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ATS RULES SECTION */}
        <section className="py-16 md:py-24 max-w-4xl mx-auto px-6 border-t border-border">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-center mb-12">The Golden Rules of ATS Friendliness</h2>
          <div className="space-y-8">
            <div className="flex gap-4 items-start">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold">1</span>
              <div>
                <h3 className="font-bold mb-1">Strictly Single-Column Layouts</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Multiple columns or tables used for positioning text are the number one cause of parsing errors. Parsers read left-to-right, scrambling multi-column texts into unreadable sequences.
                </p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold">2</span>
              <div>
                <h3 className="font-bold mb-1">Text-Based, Selectable Formats</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Always use editable Word documents (.docx) or native vector PDFs. Scanned image PDFs are unreadable for tracking systems.
                </p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold">3</span>
              <div>
                <h3 className="font-bold mb-1">No Non-Text Elements</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Charts, rating bars, illustrations, icons (e.g. phone/mail graphics), and profile photos cannot be read and often choke parser schemas. Stick to standard clean characters.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border bg-card py-8 px-6 text-center text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} ATS Resume Suite. Fully client-side database, private and open-source.</p>
      </footer>
    </div>
  );
}
