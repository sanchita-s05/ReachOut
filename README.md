# Reachout

**Find the right people. Make the first move.**

Reachout is a founder discovery and evidence-backed cold-emailing platform built for students, fresh graduates, and early-career professionals approaching startup founders in India.

Instead of mass-sending generic AI templates or guessing unverified founder emails, Reachout connects a candidate's actual resume, projects, and preferences to curated startup research, explains *why* a startup is a strong match, and helps compose concise 80–130 word emails grounded in verifiable facts.

---

## Problem Statement

Early-career builders face three obstacles when reaching out to startups:
1. **Discovery noise:** Job boards and massive B2B lead databases bury high-ownership startup teams under irrelevant listings.
2. **Unverifiable contact data:** Guessing `first@domain.com` and labeling it "verified" hurts deliverability and misleads candidates.
3. **Generic outreach:** Mass-produced cold emails fail to connect a candidate's actual engineering/product proof of work to what the startup is building.

## Product Solution

Reachout unifies the entire research-to-outreach workflow in one workspace:
- **Resume & Profile Intelligence:** Upload a PDF or DOCX resume, inspect a transparent *"What Reachout read"* summary, edit any field, and save preferences.
- **Verified Indian Startup Database:** Browse **28 researched Indian startups** and **58 founders** across 8 sectors with clickable source URLs, confidence badges, and recorded engineering signals.
- **Transparent 5-Factor Matching:** Deterministic scoring across Skills (30%), Projects & Experience (25%), Role (20%), Sector (15%), and Location (10%) with positive signals and missing-data callouts.
- **Evidence-Backed Email Composer:** Context-aware JavaScript engine generating 80–130 word outreach drafts without paid LLMs or Ollama, showing the exact candidate and company facts used.
- **Demo Safety Mode:** Outbound founder emailing is disabled. Test-sends are strictly restricted to the user's own saved email address with explicit confirmation and a `mailto:` handoff.
- **Outreach Pipeline:** Track records across 12 statuses with notes, follow-up dates, archive/restore, and live MongoDB-computed dashboard metrics.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, React Router v6, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, Helmet, Express Rate Limit, Multer
- **Database:** MongoDB Atlas (compatible with local MongoDB 8.0 for development)
- **Resume Parsing:** `pdf-parse` (PDF) and `mammoth` (DOCX)
- **Deployment Target:** Vercel (static Vite build + serverless API entrypoint at `api/index.js`) + MongoDB Atlas

---

## Architecture Overview

```
React SPA (Vite + Tailwind)
   │  x-workspace-token (256-bit random credential stored client-side)
   ▼
Express REST API (/api/* -> api/index.js on Vercel or server/index.js locally)
   ├── Workspace Auth (SHA-256 tokenHash lookup)
   ├── Resume Parser (pdf-parse / mammoth)
   ├── Matching Engine (weighted deterministic scoring)
   ├── Email Composer (context-aware deterministic generator)
   └── Domain MX Checker (dns.promises.resolveMx)
   ▼
MongoDB Atlas (Mongoose models: Workspace, CandidateProfile, Company, Founder, SavedCompany, EmailDraft, OutreachRecord, ActivityLog)
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full architecture breakdown.

---

## Folder Structure

```text
ReachOut/
├── api/
│   └── index.js                # Vercel serverless API handler
├── client/
│   ├── src/
│   │   ├── components/         # AppShell, BrandMark, ConfidenceBadge, MatchBreakdown, ProfileEditor, TestSendModal
│   │   ├── context/            # WorkspaceContext (anonymous token lifecycle + toasts)
│   │   ├── lib/                # Fetch API wrapper
│   │   └── pages/              # Landing, Onboarding, Overview, Discover, CompanyDetail, FounderDetail, Composer, Outreach, Profile, Settings
│   ├── index.html
│   └── vite.config.js
├── docs/
│   ├── ARCHITECTURE.md
│   ├── EMAIL_RESEARCH.md
│   └── METHODOLOGY.md
├── server/
│   ├── config/db.js            # Cached MongoDB connection manager
│   ├── middleware/             # workspaceAuth, rateLimiter, errorHandler
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # REST endpoints
│   ├── seed/                   # Curated startup/founder dataset & seed CLI
│   ├── services/               # resumeParser, matchingEngine, emailGenerator, emailVerifier
│   ├── tests/                  # Node test runner unit & API integration tests
│   ├── app.js
│   └── index.js
├── .env.example
├── package.json
└── vercel.json
```

---

## Local Setup Instructions

### Prerequisites
- Node.js `>= 20`
- npm `>= 10`
- A MongoDB Atlas cluster URI (or a local MongoDB instance)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your MongoDB connection string:
```bash
cp .env.example .env
```

Environment variables:
| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Local Express API port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `CLIENT_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `VITE_API_BASE_URL` | Frontend API prefix | `/api` |

### 3. Seed the curated startup & founder dataset
```bash
npm run seed
```

### 4. Run frontend and backend concurrently
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

### 5. Run tests & production build
```bash
npm test
npm run build
```

---

## Deployment Instructions (Vercel + MongoDB Atlas)

1. **MongoDB Atlas:** Create a cluster, add a database user, allow network access (`0.0.0.0/0` for Vercel serverless), and copy the `mongodb+srv://...` URI.
2. **Vercel Project:** Import the GitHub repository into Vercel. `vercel.json` is preconfigured to build `client/dist` and route `/api/*` to `api/index.js`.
3. **Environment Variables on Vercel:** Add `MONGODB_URI`, `NODE_ENV=production`, and `CLIENT_ORIGIN=https://<your-vercel-domain>` in Project Settings → Environment Variables.
4. **Initial Seed:** Run `MONGODB_URI="<atlas-uri>" npm run seed` once locally or let `api/index.js` auto-seed if the `companies` collection is empty on first request.

---

## Demo Link

- **Deployment status:** Ready for Vercel + MongoDB Atlas deployment (requires cloud account credentials — see deployment instructions above).

---

## Known Limitations

- **Founder personal emails:** Because direct founder emails are rarely published on official websites, all 58 curated founder records honestly report `Unavailable` rather than guessing patterns.
- **Resume parsing:** Scanned image-only PDFs lack selectable text; Reachout warns the user and provides a manual review/edit form.
- **Demo Safety Mode:** Automated email sending to founders is intentionally disabled; test-sends open a `mailto:` handoff only to the user's saved email.

## Future Improvements

- Optional user-supplied LLM adapter behind the modular `emailGenerator.js` interface.
- Verified careers-feed polling for live internship/new-grad openings.
- OAuth Gmail/Outlook integration for explicit, opt-in user-authorized sending.
