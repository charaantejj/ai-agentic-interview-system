# AI Agentic Interview System

An advanced, AI-powered preparation platform designed to help software engineering candidates practice, refine, and ace high-standard interviews at multi-national corporations (MNCs). The system features real-time voice and text mock interviews, automated qualitative evaluations using Google Gemini, interactive coding practice, and comprehensive topic guides.

---

## 🚀 Key Features

### 1. AI-Powered Mock Interviews
*   **Realistic Interaction:** Practice with "Alex," a cartoon-avatar AI interviewer driven by dynamic Web Speech API text-to-speech synthesis.
*   **Multi-Modal Input:** Supports **Text Only**, **Voice Only** (speak your answers directly), or **Text + Voice** options.
*   **Real-time Transcription:** Uses **Deepgram's WebSocket API (Nova-2 model)** to capture, stream, and transcribe candidate speech in real time with high accuracy.
*   **Automated Evaluation:** Generates deep analytical feedback at the end of the session, assessing strengths, weaknesses, and scoring.

### 2. MNC-Standard Performance Reports
*   **Qualitative & Quantitative Grading:** Computes an overall score (out of 100) and maps it to a letter grade (A, B, C, D) using a structured evaluation prompt.
*   **Five-Dimensional Metric Breakdown:** Scores performance across five core industry pillars:
    1.  *Technical Correctness*
    2.  *Problem Solving*
    3.  *Communication Clarity*
    4.  *Code Quality*
    5.  *System Thinking*
*   **Detailed Summary:** Read professional, actionable suggestions for improvement.

### 3. Curated Coding Practice
*   **12 Top-tier Challenges:** Practice curated questions (e.g., Two Sum, LRU Cache, Course Schedule) categorized by DSA paradigms, security, and query optimization.
*   **Rich Developer Workspace:** Split-pane layout with problem descriptions, example constraints, tabbed workspaces, and custom line-numbered editors.
*   **Multi-language Execution:** Supports **JavaScript**, **Python**, and **Java**.
    *   *JavaScript* runs live in-browser using dynamic evaluation against concrete unit tests.
    *   *Python & Java* compile/simulate on-screen logging typical compiler assertions.

### 4. Topic Guides & Interactive Flashcards
*   **6 Core Tech Syllabi:** Structured guides covering System Design, Data Structures, Algorithms, Databases, Behavioral Prep (STAR method), and Web Security.
*   **Interactive Review:** Use flip-to-reveal digital flashcards to test concepts like CORS, TLS Handshakes, ACID properties, and Cassandra architecture.
*   **Progress Tracking:** Check off completed modules to save progress and visually track preparation milestones.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | [Next.js 15.1.7](https://nextjs.org/) (App Router) | Modern, optimized React framework with SSR & file-based routing |
| **UI Library** | [React 19.2.4](https://react.dev/) | Component-based interactive UI |
| **Styling** | [Tailwind CSS 3.4.19](https://tailwindcss.com/) & PostCSS | Utility-first CSS styling for custom, sleek dashboard designs |
| **Icons & Visuals** | [Lucide React](https://lucide.dev/) | Scalable icon system for clean, modern representation |
| **Celebrations** | [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) | Milestone and pass celebrations |
| **Speech Translation** | [Deepgram SDK](https://deepgram.com/) (v5+) | Real-time voice-to-text conversion |
| **Evaluation Engine** | [Google Gemini 2.5 Flash](https://ai.google.dev/) | Structured JSON evaluations of interview transcripts |
| **Database & Auth** | [Supabase SSR](https://supabase.com/) | Cloud database (PostgreSQL) and user authentication (hybrid) |

---

## 🧱 Architecture & Flow

### Hybrid Database & Auth Strategy (`src/lib/database.ts` & `src/lib/authContext.tsx`)
The application is designed to be fully functional out-of-the-box with **zero-setup fallback**:
1.  **Supabase Mode:** When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are defined, user registrations, sessions, progress state, and interviews are securely persisted to PostgreSQL tables.
2.  **Mock / LocalStorage Mode:** If Supabase keys are absent, the application transparently transitions to using the browser's `localStorage` as database/session storage, keeping the application 100% interactive and self-contained for local developers.

```
                  ┌─────────────────────────────────────┐
                  │          App Initialization         │
                  └──────────────────┬──────────────────┘
                                     │
                     Is Supabase Key configured?
                                     │
                  ┌──────────────────┴──────────────────┐
                 Yes                                   No
                  │                                     │
                  ▼                                     ▼
        ┌──────────────────┐                  ┌──────────────────┐
        │  Supabase Auth   │                  │   Local Mock     │
        │ & Database Mode  │                  │  LocalStorage    │
        └──────────────────┘                  └──────────────────┘
```

### Mock Interview Evaluation Pipeline
```
 [Audio Recording] ──────► [Deepgram WebSockets] ────► [Real-Time Transcript]
                                                             │
                                                             ▼
 [Gemini API (POST)] ◄──── [Formatted Message Log] ◄──── [End Interview]
         │
         ▼
 [Gemini 2.5 Flash] (Uses Structured JSON Schema Constraint)
         │
         ▼
 [Structured Assessment] ──► [Database / LocalStorage] ──► [Render /report Page]
```

---

## 📡 API Endpoints (`src/app/api`)

### 1. Deepgram Token Generation (`/api/deepgram-token`)
*   **Method:** `POST`
*   **Purpose:** Securely signs and returns a temporary authentication token with a 5-minute Time-to-Live (TTL) from Deepgram.
*   **Security:** Hides credentials on the server side so client browsers do not expose secret API keys.

### 2. Gemini Evaluation (`/api/evaluate`)
*   **Method:** `POST`
*   **Payload:** Includes domain, experience level, candidate's name, and full conversation transcript messages array.
*   **Functioning:** Queries the `gemini-2.5-flash` model. It forces the response format to match a strict JSON schema containing:
    *   `overall_score`: Integer (0–100)
    *   `overall_grade`: String (A, B, C, D)
    *   `assessment_summary`: Qualitative review paragraph
    *   `scores`: Object mapping sub-scores (`technical`, `problem_solving`, `communication`, `code_quality`, `system_thinking`)

---

## ⚙️ Environment Configuration

Create a `.env.local` file in the root directory:

```env
# Google Gemini API (Required for Interview Evaluation)
GEMINI_API_KEY=your_gemini_api_key_here

# Deepgram API (Required for Voice Recognition transcription)
DEEPGRAM_API_KEY=your_deepgram_api_key_here

# Supabase Configurations (Optional - Fallbacks to localStorage if omitted)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 💻 Getting Started

### Prerequisites
*   Node.js (v18.x or v20.x recommended)
*   npm or yarn

### Installation
1.  Clone the repository and navigate to the directory:
    ```bash
    git clone <repository-url>
    cd ai-agentic-interview-system
    ```
2.  Install packages:
    ```bash
    npm install
    ```
3.  Configure variables inside `.env.local` as shown in the Configuration section.
4.  Run the development server:
    ```bash
    npm run dev
    ```
5.  Open [http://localhost:3000](http://localhost:3000) in your browser.
