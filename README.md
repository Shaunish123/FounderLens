# 🔭 FounderLens — VC Intelligence Interface

> A premium, Harmonic-style VC discovery and enrichment platform built in ~8 hours using vibe coding workflows. Discover companies, enrich profiles with live AI scraping, score against your investment thesis, and take action — all from a single interface.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=for-the-badge&logo=tailwindcss)
![Shadcn/UI](https://img.shields.io/badge/Shadcn%2FUI-latest-white?style=for-the-badge)
![TanStack Table](https://img.shields.io/badge/TanStack_Table-v8-red?style=for-the-badge)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Live Demo](#-live-demo)
- [What Sets This Apart](#what-sets-this-apart-strategic-analysis)
- [Smart Features](#-smart-features)
- [Architecture](#-architecture)
- [Workflow](#-workflow)
- [Hour-by-Hour Build Log](#-hour-by-hour-build-log)
- [Project Structure](#-project-structure)
- [Environment Variables](#-environment-variables)
- [Local Setup](#-local-setup)
- [Deployment (Vercel)](#-deployment-vercel)
- [API Reference](#-api-reference)
- [Security Notes](#-security-notes)

---

## 🧠 Overview

FounderLens is a VC deal-flow intelligence tool that enables investors to:

1. **Discover** — Browse and filter a seeded company database
2. **Enrich** — Pull live AI-scraped data from company public websites
3. **Score** — Automatically match companies against a personal investment thesis
4. **Act** — Save to lists, add notes, export to Excel/CSV

Built as a take-home challenge to demonstrate: full-stack Next.js 16 (App Router), server-side API safety, real LLM integration, and premium UI/UX — shipped in a single day.

---

## 🚀 Live Demo

https://founder-lens-nu.vercel.app/

> **Deployed on Vercel.** See [Deployment (Vercel)](#-deployment-vercel) section for setup details.

---

## What Sets This Apart (Strategic Analysis)

Why FounderLens? 

Most sourcing tools are boring CRUD apps. FounderLens is a decision-support engine built specifically for the VC workflow.

1. Thesis-First Discovery

While other tools default to broad filters, FounderLens is driven by a custom Thesis Engine. What is a "strong lead" is subjective to the fund; our system uses your specific investment criteria to filter the noise.

2. Explainable AI (The "Why" vs. "What")

VCs don't trust "black box" scores. FounderLens features an Explanation Engine that breaks down every match score into auditable reasons (e.g., "+15 Industry Overlap", "-5 Stage Mismatch"), making every recommendation transparent.

3. High-Signal Velocity

We don't just summarize text; we perform Signal Extraction. Our pipeline identifies "Green Flags" like recent hiring trends, product launches, or blog updates, rendering them in a visual timeline so you can feel the company's momentum.

## ✨ Smart Features

| Feature | Description |
|---|---|
| 🧠 **Thesis Brain** | Set your investment focus, target stages & industries. Persists to `localStorage`. Default thesis detected — CTA prompts setup when uncustomised. |
| ⚡ **Live Enrichment** | Click "Enrich" on any profile — fetches real public website content via Jina Reader → LLM. Accepts company metadata as fallback context when scraping fails. |
| 📊 **Explainable Scoring** | 0–100 thesis match score with labeled breakdown (industry, stage, signals, keywords, location, flags) and typed reasons (match / caution / fail). |
| 📡 **Signal Detection** | Auto-detects careers pages, blogs, changelogs from enriched data. Detected links are injected as timeline events and shown as clickable signal chips. |
| 🗂️ **Lists** | Create named lists, add/remove companies, export as CSV or JSON |
| 💾 **Save Search** | Planned feature — persist active filter state to `localStorage` and restore it on next visit |
| 📤 **Excel Export** | Download the current filtered table view as `.xlsx` |
| ⌨️ **Keyboard Shortcuts** | `Cmd+K` search, `E` to enrich, `Esc` to go back |
| 🕐 **Signal Timeline** | Chronological event feed per company. Signal links (careers / blog / changelog) are injected at the top of the timeline after enrichment. |
| 📝 **Private Notes** | Per-company notes stored in `localStorage` under `founderlens-notes-{id}` — never leaves your browser |
| 🌑 **Premium Dark UI** | Zinc-based dark theme with Shadcn/UI, staggered entrance animations, hover transitions, and consistent spacing |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                     │
│                                                         │
│  ┌──────────┐  ┌────────────┐  ┌──────────────────────┐ │
│  │ /thesis  │  │ /companies │  │  /companies/[id]      │ │
│  │          │  │            │  │                      │ │
│  │Thesis    │  │TanStack    │  │ Profile + Timeline   │ │
│  │Context   │  │Table +     │  │ Notes + Scoring      │ │
│  │(localStorage)│Filters   │  │ Enrich Button        │ │
│  └──────────┘  └────────────┘  └──────────┬───────────┘ │
│                                           │             │
│  ┌──────────┐                             │ POST        │
│  │ /lists   │                             │ /api/enrich │
│  │(localStorage)                          │             │
│  └──────────┘                             │             │
└───────────────────────────────────────────┼─────────────┘
                                            │
┌───────────────────────────────────────────▼─────────────┐
│                  Next.js API Routes (Server)             │
│                                                         │
│   /api/enrich                                           │
│   ├── 1. Receive company URL + metadata                │
│   ├── 2. Fetch r.jina.ai/{url} → Markdown              │
│   ├── 3. Send Markdown → Groq (Llama 3) / Gemini       │
│   └── 4. Return structured JSON (never exposes keys)   │
│                                                         │
│   API Keys: GROQ_API_KEY, GEMINI_API_KEY, JINA_API_KEY │
│   (server-only, .env.local, never bundled to client)   │
└─────────────────────────────────────────────────────────┘
                         │
        ┌────────────────┴───────────────┐
        │                                │
┌───────▼────────┐              ┌────────▼───────┐
│  Jina Reader   │              │  Groq / Gemini  │
│  r.jina.ai     │              │  LLM API        │
│  (Web → MD)    │              │  (MD → JSON)    │
└────────────────┘              └────────────────┘
```

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.1.6 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 + `tw-animate-css` + Shadcn/UI (Zinc dark theme) |
| Table | TanStack Table v8 |
| State | React Context + `useLocalStorage` hook |
| AI/LLM | Groq (Llama 3.3 70B) with Gemini 2.0 Flash fallback |
| Web Scraping | Jina Reader API (`r.jina.ai`) |
| Export | `xlsx` package |
| Icons | Lucide React |

---

## 🔄 Workflow

The intended user journey mirrors a real VC workflow:

```
Set Thesis → Discover → Open Profile → Enrich → Score → Act
    │              │           │           │        │      │
 /thesis     /companies   /companies    API     Scoring  Save /
 (Brain)      (Table)       /[id]     /enrich   Panel   Note /
                                                         Export
```

---

## 🕐 Hour-by-Hour Build Log

### Hour 1 — Project DNA & Strategy

**Goal:** Establish the foundation and the "Brain" of the app.

- Initialized Next.js 16 (App Router) with TypeScript, Tailwind CSS v4, and Shadcn/UI
- Configured Zinc-based dark theme globally via `globals.css` and `layout.tsx`
- Built `RootLayout` with the Shadcn Sidebar component containing:
  - Dashboard (`/`)
  - Discovery (`/companies`)
  - Thesis (`/thesis`)
  - Lists (`/lists`)
- Implemented `useLocalStorage` custom hook (`src/hooks/use-local-storage.ts`) for type-safe browser persistence
- Built `ThesisContext` (`src/lib/context.tsx`) wrapping the app — persists thesis state to `localStorage`
- Built `/thesis` page:
  - **Investment Focus** — free-text textarea
  - **Stage Badges** — toggle-able (Pre-Seed, Seed, Series A, B, C+)
  - **Target Industries** — multi-select tag input
- All thesis data persists across page refreshes via context → localStorage

**Key decision:** Thesis-first approach — the "Brain" had to exist before scoring could work.

---

### Hour 2 — The Discovery Engine

**Goal:** Build a powerful, filterable company table.

- Built `/companies` page using **TanStack Table v8**
- Seeded with `data/mockCompanies.json` (20 companies: Name, Website, Sector, Stage, Location)
- Added **faceted filters** for Sector and Stage in the table toolbar
- Implemented **real-time search** with `globalFilter` state — filters all columns simultaneously
- Added **row checkboxes** with `RowSelectionState`
- When 1+ rows selected, a **Bulk Actions** dropdown appears:
  - Add to List
  - Export selected rows
- Added column sorting on all fields
- Added pagination controls

**Key decision:** TanStack Table was chosen over a simpler solution because it handles sorting, filtering, pagination and selection in one composable API.

---

### Hour 3 — The Intelligence Profile

**Goal:** Build the per-company deep-dive view.

- Created `/companies/[id]` dynamic route using Next.js App Router `use(params)` pattern
- **Profile Header:**
  - Company name (large)
  - Stage badge (color-coded)
  - Website hyperlink
  - Prominent **Enrich** button with `Sparkles` icon
- **Two-column grid layout:**
  - Left: Company Overview (summary + bullets from mock/enriched data)
  - Right: Thesis Match panel (score + reasons)
- **Signal Timeline:** Vertical event feed with `MOCK_TIMELINES` constant
  - Events: Seed Round, Product Launch, etc.
  - Enrichment-detected signals inject into timeline dynamically
- **Private Notes:** `useLocalStorage(\`founderlens-notes-${id}\`)` — notes are scoped per company ID and never leave the browser

---

### Hour 4 — The Enrichment Bridge (API)

**Goal:** Wire real AI-powered web scraping safely behind a server endpoint.

- Created `src/app/api/enrich/route.ts` (Next.js Route Handler — **server only**)
- **Enrichment pipeline:**
  1. Receive `{ url, companyName, sector, stage, location, description }` in POST body
  2. Strip protocol from URL (`https://example.com` → `example.com`) before passing to Jina
  3. Fetch `https://r.jina.ai/{bareUrl}` with `JINA_API_KEY` header → returns page as clean Markdown (20 s timeout)
  4. If Jina fails, build a rich fallback context from company metadata so LLM can still produce meaningful output
  5. Send context to **Groq (Llama 3.3 70B)** with VC Associate system prompt
  6. Gemini 2.0 Flash used as fallback if Groq is unavailable
  7. If neither key is configured, return structured mock data so the UI still works
  8. Return structured JSON to client
- **LLM output schema:** `summary`, `whatTheyDo` (5 bullets), `signalLinks` (careers / blog / changelog URLs or null), `signals` (string tags), `timeline` (typed events), `score` (0–100), `scoreReasoning`
- Added **in-memory cache** (`Map<string, EnrichedData>`) to avoid redundant API calls per server lifecycle
- Wired the "Enrich" button to POST to `/api/enrich` with a `Loader2` spinner during loading
- Stores both `lastEnrichedAt` and `enrichedAt` timestamps; header displays whichever is available

**Security:** API keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `JINA_API_KEY`) are read exclusively via `process.env` inside the Route Handler. They are **never** imported in or passed to any client component.

---

### Hour 5 — The Scoring Brain

**Goal:** Make the thesis actionable with automatic scoring.

- Built `src/lib/scoring.ts` utility with `scoreCompanyAgainstThesis()` function returning `ScoringResult`:
  - `percentage` (0–100), `totalScore`, `maxScore`, `breakdown[]`, `reasons[]`
- **Scoring breakdown (labeled categories):**
  - Industry match — 20 pts
  - Stage match — 15 pts
  - Signal & keyword overlap against thesis focus text — 25 pts
  - Location / geography match — 10 pts
  - Green flag hits — up to +15 pts
  - Red flag hits — penalty
- Each reason typed as `"match"` | `"caution"` | `"fail"`
- Built **Explainable Scoring Panel** on the profile page:
  - SVG score ring with animated fill
  - Color-coded: green (75+), yellow (50–74), red (<50)
  - Per-category bar chart with points / maxPoints
  - Reasons list with typed icons
- Score recalculates automatically via `useMemo([company, thesis])` — updates immediately after enrichment

---

### Hour 6 — UI Polish & Signals

**Goal:** Elevate from functional to premium.

- **Signal Detection in Timeline:**
  - After enrichment, `signalLinks` (careers / blog / changelog) are injected as typed `TimelineEvent` entries at the top of the timeline
  - Each signal type has a distinct Lucide icon and colour-coded badge (violet = hiring, amber = blog, blue = product)
  - Signal links also shown as clickable chip buttons in the Company Overview card
- **Default Thesis CTA:**
  - Dashboard compares active thesis against `DEFAULT_THESIS` constant
  - If unchanged, shows an amber "Default" badge on the Active Thesis card and a full-width "Set up your Investment Thesis" CTA banner with link to `/thesis`
- **Animations (Tailwind v4 `tw-animate-css`):**
  - Staggered `animate-in fade-in slide-in-from-bottom-3/4` on dashboard stat cards (60 ms increments)
  - `slide-in-from-right-4` entrance on the Thesis Match card
  - `transition-colors duration-150` on all table row hovers
  - `hover:-translate-y-0.5 hover:shadow-lg` lift on stat cards
- **Last Enriched** timestamp shown in profile header — uses `lastEnrichedAt ?? enrichedAt` fallback so it always displays

---

### Hour 7 — Power User Features

**Goal:** Make the app feel like a real professional tool.

- **Excel Export:**
  - Installed `xlsx` package
  - "Export to Excel" button on `/companies` exports current **filtered + sorted** view
  - File named `founderlens-companies-{date}.xlsx`
- **Keyboard Shortcuts** (global hook):
  - `Cmd+K` / `Ctrl+K` → focus search bar
  - `E` → trigger Enrich on company profile page
  - `Esc` → navigate back to `/companies`
- **Save Search:** _(planned)_
  - Architecture: "Save Search" button on `/companies` persists `columnFilters` + `globalFilter` to `localStorage`
  - Saved filter presets would appear in a sidebar section for one-click restore
  - Not yet implemented in the current codebase

---

### Hour 8 — Documentation & Deployment Prep

**Goal:** Production-ready code hygiene and documentation.

- Audited all files — confirmed zero API keys in client components
- Verified `.env.local` is in `.gitignore`
- Ensured `next build` completes with no type errors
- Confirmed all `use client` / `use server` boundaries are correct
- Wrote this README

---

## 📁 Project Structure

```
founderlens/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # RootLayout with Sidebar + Providers
│   │   ├── page.tsx                # Dashboard (/) with thesis CTA
│   │   ├── globals.css             # Tailwind v4 + tw-animate-css imports
│   │   ├── companies/
│   │   │   ├── page.tsx            # Discovery table (/companies)
│   │   │   └── [id]/
│   │   │       └── page.tsx        # Company profile (/companies/[id])
│   │   ├── thesis/
│   │   │   └── page.tsx            # Thesis brain (/thesis)
│   │   ├── lists/
│   │   │   └── page.tsx            # Lists manager (/lists)
│   │   └── api/
│   │       └── enrich/
│   │           └── route.ts        # 🔒 SERVER-ONLY enrichment endpoint
│   ├── components/
│   │   ├── ui/                     # Shadcn/UI components
│   │   ├── app-sidebar.tsx         # Global sidebar navigation
│   │   ├── search-dialog.tsx       # Global Cmd+K search
│   │   ├── topbar.tsx              # Top navigation bar
│   │   └── providers.tsx           # Context providers wrapper
│   ├── data/
│   │   └── mockCompanies.json      # Seed data (20 companies)
│   ├── hooks/
│   │   └── use-local-storage.ts    # Type-safe localStorage hook
│   └── lib/
│       ├── context.tsx             # ThesisContext + CompaniesContext + ListsContext
│       ├── scoring.ts              # Thesis match scoring engine
│       ├── types.ts                # Shared TypeScript interfaces
│       └── utils.ts                # cn() and helpers
├── .env.local                      # 🔒 API keys (never commit)
├── .gitignore                      # Includes .env.local
├── components.json                 # Shadcn/UI config
├── next.config.ts
├── postcss.config.mjs              # Tailwind v4 PostCSS config
└── tsconfig.json
```

---

## 🔑 Environment Variables

Create a `.env.local` file in the project root:

```bash
# .env.local

# Google Gemini 2.0 Flash (Fallback LLM)
# Get key: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_key_here

# Groq — Llama 3.3 70B (Primary LLM, faster + free tier)
# Get key: https://console.groq.com/keys
GROQ_API_KEY=your_groq_key_here

# Jina Reader (Web scraping — works without key, key increases rate limit)
# Get key: https://jina.ai/reader
JINA_API_KEY=your_jina_key_here
```

### Key Priority Logic

| Scenario | Behavior |
|---|---|
| `GROQ_API_KEY` set | Uses Groq (Llama 3.3 70B) — preferred |
| Only `GEMINI_API_KEY` set | Falls back to Gemini 2.0 Flash |
| Neither key set | Returns structured mock/fallback data |
| No `JINA_API_KEY` | Jina Reader still works (public, rate-limited) |

---

## 💻 Local Setup

### Prerequisites

- Node.js 18.17+ 
- npm / pnpm / yarn

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/founderlens.git
cd founderlens

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
# Edit .env.local and add your API keys

# 4. Run the development server
npm run dev

# 5. Open in browser
# http://localhost:3000
```

### First-Time Usage

1. Navigate to **Thesis** (`/thesis`) — set your investment focus, stages, and target industries
2. Go to **Discovery** (`/companies`) — browse and filter the seeded company list
3. Click any company → open its **Profile**
4. Click **Enrich** (✦ button) — watch real AI enrichment populate the profile
5. View the **Thesis Match Score** update automatically
6. Add **Notes**, save to a **List**, or **Export**

---

## 🚀 Deployment (Vercel)

### Steps

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy (first time — follow prompts)
vercel

# 4. Set environment variables in Vercel Dashboard
# Go to: Project Settings → Environment Variables
# Add: GROQ_API_KEY, GEMINI_API_KEY, JINA_API_KEY
# Set environment: Production + Preview + Development

# 5. Redeploy to pick up env vars
vercel --prod
```

### Vercel Environment Variables UI

```
Settings → Environment Variables

Name              | Value              | Environment
GROQ_API_KEY      | gsk_...            | Production, Preview
GEMINI_API_KEY    | AIza...            | Production, Preview  
JINA_API_KEY      | jina_...           | Production, Preview
```

### Build Verification

```bash
# Run locally to verify build passes before deploying
npm run build
npm run start
```

Expected output:
```
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Collecting page data
✓ Generating static pages
```

---

## 🔌 API Reference

### `POST /api/enrich`

Enriches a company profile using Jina Reader + LLM. **Server-side only.**

**Request:**
```json
{
  "url": "https://example.com",
  "companyName": "Example Corp",
  "sector": "AI / ML",
  "stage": "Seed",
  "location": "London, UK",
  "description": "Optional free-text description"
}
```
> `url` is required. All other fields are optional context passed to the LLM as a fallback when Jina scraping fails.

**Response:**
```json
{
  "summary": "Example Corp builds AI-powered analytics for enterprise sales teams. Their platform integrates with existing CRMs to surface pipeline risk in real time.",
  "whatTheyDo": [
    "Real-time pipeline intelligence",
    "CRM integration with Salesforce and HubSpot",
    "AI forecasting with 94% accuracy",
    "Automated deal-risk alerts",
    "Revenue operations dashboards"
  ],
  "signals": ["Actively Hiring", "B2B SaaS", "API-first", "Enterprise Focus"],
  "signalLinks": {
    "careers": "https://example.com/careers",
    "blog": "https://example.com/blog",
    "changelog": null
  },
  "timeline": [
    { "date": "2026-02", "title": "Series A Closed", "description": "Raised $12M to expand the sales team.", "type": "funding" },
    { "date": "2025-09", "title": "Product v2 Launched", "description": "Shipped new forecasting engine.", "type": "product" }
  ],
  "score": 78,
  "scoreReasoning": [
    "Strong B2B SaaS fit with enterprise focus",
    "API-first design signals platform potential",
    "Active hiring indicates growth phase"
  ]
}
```

**Error Responses:**
```json
{ "error": "url is required" }                          // 400
{ "error": "Enrichment failed", "details": "..." }      // 500
```

---

## 🔒 Security Notes

- ✅ All API keys live in `.env.local` and are accessed only via `process.env` in server-side Route Handlers
- ✅ No API keys are imported into any `"use client"` component
- ✅ `.env.local` is in `.gitignore`
- ✅ The `/api/enrich` endpoint only scrapes **public pages** — no authentication bypass
- ✅ Jina Reader is used as the scraping layer — it only accesses publicly available content
- ✅ User notes and lists are stored in `localStorage` — never sent to any server

---



## 📝 License

MIT — built as a take-home challenge. Free to use and extend.

---

<p align="center">Built with ⚡ in ~8 hours · FounderLens 2026</p>
