# 📄 ATS Resume Suite & Career Co-Pilot

> A sleek, high-grade, zero-cost workspace designed to help job seekers build recruiter-parsed resumes, optimize keywords using Gemini AI, track applications, and master mock interviews.

---

## 🚀 Interactive Feature Walkthrough

Select a module below to explore its details:

<details>
<summary><b>📝 ATS-Optimized Resume Builder</b></summary>

* **Strict Single-Column Architecture**: Designed from the ground up to prevent recruiter parser chokes (no text boxes, multi-column blocks, or tables).
* **Dual Format Export**: Download fully formatted Word documents (`.docx`) or text-selectable vector PDFs (`.pdf`).
* **Standard Heading Hierarchy**: Uses clean, recognizable section names to maximize matching.
* **Minimalist Typography**: Employs standardized system fonts for maximum compatibility.
</details>

<details>
<summary><b>🔍 AI Keyword & STAR Bullet Optimizer</b></summary>

* **Real-time Scoring**: Paste a target job description and get a 0–100 matching score instantly.
* **Keyword Audit**: Highlights exactly which industry keywords are present or missing.
* **STAR Methodology Improver**: Paste a weak bullet point and let Gemini transform it using the **Action + Context + Quantifiable Result** formula.
</details>

<details>
<summary><b>📊 Kanban Application Tracker</b></summary>

* **Full Pipeline Management**: Drag-and-drop or status-click stages from *Wishlist* to *Applied*, *Interviewing*, *Offered*, and *Rejected*.
* **Resume Pinning**: Link specific resume versions to individual job applications to track what you sent where.
* **Custom Notes & Cover Letters**: Save custom cover letters and interview prep materials directly under the application card.
</details>

<details>
<summary><b>💬 AI Interview Prep Coach</b></summary>

* **Tailored Mock Questions**: Dynamically generates 5 high-impact behavioral and technical questions based on your resume achievements and the target job description.
* **Expected Talking Points**: Outlines critical achievements you should reference.
* **Sample Answers**: Provides template responses optimized for your background.
</details>

---

## 🛠️ Architecture & Tech Stack

This project is built to run entirely locally with **zero operational costs**:

* **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Server Actions)
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
* **Database**: Local SQLite Database managed via [Prisma ORM](https://www.prisma.io/)
* **Intelligence**: [Google Gen AI SDK](https://github.com/google/generative-ai-js) (utilizing `gemini-1.5-flash` on the free tier)
* **Document Exporters**: [docx](https://docx.js.org/) & [@react-pdf/renderer](https://react-pdf.org/)

```
                    ┌────────────────────────┐
                    │  Next.js App Router UI │
                    └─────┬────────────┬─────┘
                          │            │
             (Prisma ORM) │            │ (Google Gen AI SDK)
                          ▼            ▼
                    ┌──────────┐  ┌───────────────────────┐
                    │ SQLite   │  │ Gemini 1.5 Flash API  │
                    │ (dev.db) │  │ (Zero-Cost Free Tier) │
                    └──────────┘  └───────────────────────┘
```

---

## ⚙️ Getting Started

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Environment Setup
Create a `.env` file in the root directory:
```env
# Google Gemini API key from Google AI Studio (https://aistudio.google.com/)
GEMINI_API_KEY=your_gemini_api_key_here

# Local SQLite connection string
DATABASE_URL="file:./dev.db"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Setup & Migrations
Initialize your local database and sync the Prisma schema:
```bash
npx prisma db push
```

### 5. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application dashboard.

---

## 🛡️ Security & Privacy Audit

Before every release, we run safety sweeps. The codebase is configured with the following security guidelines:
1. **Secrets Isolation**: No hardcoded API keys. All calls to the Gemini model dynamically verify that `process.env.GEMINI_API_KEY` is loaded and throw explicit warnings if missing.
2. **Local Data Isolation**: The application database (`dev.db`, journal, and WAL files) is fully contained in your local filesystem.
3. **Strict Ignore Filters**: Our `.gitignore` is optimized to block leaking any developer secrets (`.env*`), temporary sqlite binaries (`*.db*`), and testing outputs.

---

## 🎓 The Golden Rules of ATS Friendliness

To maximize your response rates, this suite enforces standard resume structure:

| Rule | Description | Status in Builder |
| :--- | :--- | :--- |
| **Single Column Only** | Multi-column layouts parse out of order (left-to-right reading flow). | **Enforced** |
| **No Text Boxes / Tables** | Floating shapes and tables can block indexing. | **Enforced** |
| **Selectable Formats** | Scanned PDF images are unreadable. Always use vector PDF or Word `.docx`. | **Enforced** |
| **No Images/Icons** | Graphics like phone symbols or profile pictures cause parser errors. | **Enforced** |
