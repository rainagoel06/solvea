# Solvea — Understand. Solve. Learn.

Solvea is a full-stack AI-powered learning platform built for students across Indian and international education boards (**CBSE**, **ICSE/ISC**, **NIOS**, **State Boards**, **IB**, **Cambridge**), covering Grades 1–12 and Senior Secondary streams.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Node.js `node:sqlite`**, and **Groq AI**.

---

## Features

- **Authentication & Onboarding**: Email/password signup and login with HTTP-only session cookies, followed by board, state, grade (1–12), stream, subjects, and learning goal setup.
- **Ask Solvea (`/ask`)**: Streaming AI academic tutor tailored to the student's grade, board, stream, and subject, with dynamic syllabus-aligned suggested questions, multi-turn conversation history, and automatic question saving.
- **Step-by-Step Solutions (`/solve/[id]`)**: Structured **Approach → Steps → Final Answer** breakdowns with interactive per-step understanding actions (*Explain*, *Simplify*, *Another Method*, *Why?*) and contextual follow-up chat powered by Groq AI.
- **Learn (`/learn`)**: Guided subject and topic journeys (*Learn → Example → Try It → Mini Challenge → Quick Quiz → Practice*) with curated study resources.
- **Quiz & Play (`/quiz-and-play`, `/quiz`, `/play`)**:
  - **Syllabus Quizzes**: Curriculum-aligned MCQ generation via Groq AI (with offline question-bank fallback), difficulty levels (*Easy*, *Medium*, *Hard*), and weak-topic tracking.
  - **Games & Puzzles**: Subject-based puzzles (number patterns, code debugging, word puzzles) with a 24-hour daily grid reset and a 60-second Daily Challenge.
- **Progress & Learning Hub (`/progress`)**: XP, daily streaks, level progression (*Explorer → Learner → Problem Solver → Thinker → Master*), topic mastery, quiz performance, and subject-level analytics.
- **My Library & Notes (`/library`, `/notes`, `/saved`, `/history`)**: Searchable solved-question history, bookmarks, and personal study notes.
- **Concept Explorer & Settings (`/explore`, `/profile`, `/settings`)**: Concept lookup, profile management, explanation depth (*Simple*, *Standard*, *Detailed*), and annual data retention controls.

---

## Tech Stack

### Frontend
- **Framework**: Next.js 16.3.6 (App Router, Turbopack)
- **UI & Styling**: React 19, TypeScript 5, Tailwind CSS v4, Lucide React icons
- **State Management**: React Context (`src/context/AppContext.tsx`) synced with backend persistence

### Backend
- **API Routes** (`src/app/api/`):
  - `POST /api/auth/signup` — Account creation with salted `scrypt` password hashing (`src/lib/auth.ts`)
  - `POST /api/auth/login` — Credential verification & session cookie issuance
  - `POST /api/auth/logout` — Session invalidation
  - `GET /api/auth/me` — Session hydration & full user state retrieval
  - `POST /api/user/state` — Authenticated persistence of user profile, onboarding, history, quizzes, notes, XP, and streaks
  - `POST /api/groq` — Groq AI proxy supporting `solve` (streaming), `suggest_questions`, `quiz`, `followup`, and `explain_step` with multi-model fallback
- **Database** (`src/lib/db.ts`): SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`), stored locally in `data/solvea.db` (auto-initialized on startup with tables `users`, `sessions`, and `user_data`, plus a seeded demo account).

---

## Prerequisites

- **Node.js >= 22.5** (tested on Node v24.13.1 — required for built-in `node:sqlite`)
- **npm**
- A **Groq API key** from [console.groq.com](https://console.groq.com/) (optional for offline quiz fallback, required for live AI tutoring & generation)

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/rainagoel06/solvea.git
   cd solvea
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Add your Groq API key to `.env.local`:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

   > **Demo Account** (auto-seeded on first run):
   > - Email: `aarav@example.com`
   > - Password: `password123`

---

## Scripts

```bash
npm run dev      # Start Next.js development server
npm run build    # Create production build
npm run start    # Start production server
npm run lint     # Run ESLint
npx tsc --noEmit # Run TypeScript type check
```

---

## Project Structure

```text
src/
├── app/
│   ├── (public)/          # Landing, Features, and About pages
│   ├── (app)/             # Authenticated app pages (Dashboard, Ask, Learn, Quiz & Play, Progress, Library, Notes, Explore, Profile, Settings)
│   ├── api/               # Next.js Route Handlers (auth, user state, Groq AI)
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   └── onboarding/        # Board, grade, stream & subject onboarding
├── components/
│   ├── layout/            # AppShell, Sidebar, Topbar, BottomNav, PublicNavbar, Footer
│   ├── solvea/            # Domain components (QuizPlayer, SubjectPerformanceCard, UploadArea, etc.)
│   └── ui/                # Reusable UI primitives
├── context/
│   └── AppContext.tsx     # Global client state + backend state synchronization
└── lib/
    ├── auth.ts            # Password hashing (scrypt) & session token generation
    ├── db.ts              # SQLite schema initialization, seeding & queries
    ├── services/          # Curriculum, gamification, quiz bank, puzzles, study resources
    └── types.ts           # Shared TypeScript interfaces
```
