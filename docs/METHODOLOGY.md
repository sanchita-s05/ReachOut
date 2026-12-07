# Reachout — Product & Engineering Methodology

### 1. Approach

Students and early-career professionals looking for high-ownership internships or engineering roles at startups face a clear workflow gap. Traditional job boards optimize for keyword-matched volume applications, while B2B sales tools (such as Apollo, Instantly, Smartlead, Lemlist, Woodpecker, and Hunter) optimize for high-volume outbound sequences, inbox rotation, and multi-channel sales cadences.

Studying reference workflows like **Mapped** (`mpped.com`, which connects a student's resume and background to relevant professionals via concrete shared anchors) alongside established outbound platforms revealed what matters for early-career founder outreach—and what to deliberately exclude:
- **Keep:** Structured resume review (*"What Reachout read"*), ranked discovery by real relevance, transparent connection reasoning, focused drafting around proof of work, and a clean follow-up pipeline.
- **Exclude:** Bulk email blasts, multi-inbox warm-up farms, automated follow-up spam, and guessed email addresses labeled as "verified."

Reachout is designed so a student can start immediately without a sign-up wall, upload a resume (or build a profile manually), see *why* specific Indian startups match their skills and projects, inspect verified founder and company sources, draft an 80–130 word email anchored in real work, and manage their outreach pipeline safely.

---

### 2. Data sourcing

Every startup and founder record in Reachout's initial database (**28 Indian startups** and **58 founders**) was manually researched and verified rather than synthetically generated.

- **Primary sources preferred:**
  1. Official company websites (e.g., `sarvam.ai`, `atomicwork.com`, `rocketlane.com`, `juspay.io`, `postman.com`, `browserstack.com`, `wingify.com`).
  2. Official engineering blogs and public careers portals (e.g., Razorpay Engineering, Wingify Engineering, Smallcase *Making smalltalk*, Sprinto Lever board, Postman Careers).
  3. Official GitHub organizations and Hugging Face hubs (e.g., `github.com/sarvamai`, `github.com/signoz/signoz`, `github.com/appsmithorg/appsmith`, `github.com/hasura/graphql-engine`).
  4. Reputable secondary publications and startup trackers where primary pages lacked funding/year details (e.g., TechCrunch, Entrackr, Inc42, Together Fund, Y Combinator directory, Wikipedia).
- **Compliance & Terms:** No LinkedIn scraping or paywall bypassing was performed.
- **Source storage & freshness:** Every `Company` and `Founder` document stores an array of clickable `sourceUrls` (`{ label, url }`), a `lastResearchedDate` (`2026-12-07`), and a strict `confidenceLevel` enum (`Verified from an official source`, `Supported by a credible secondary source`, `Publicly listed but not independently verified`, `Inferred from available evidence`, `Unavailable`, `Needs review`).
- **Limitations:** Startup funding stages, active hiring openings, and team roles change quickly. Records marked `hiringVerified: false` clearly warn users that no verified live job board URL was confirmed during research.

---

### 3. Email-finding method

Reachout treats contact research with strict transparency and refuses to fabricate deliverability claims:

1. **Public discovery first:** We checked official websites, GitHub repositories, and documentation for publicly listed contact addresses. While 4 companies publicly list general/support channels (such as `contact@sarvam.ai`, `support@signoz.io`, `support@appsmith.com`, and `support@hasura.io`), **0 out of 58 founders** publish a personal direct email address on official public pages. Accordingly, those 58 founder records are marked `Unavailable` with clear notes explaining what official contact or careers channels exist.
2. **No pattern guessing:** Common heuristics like `firstname@domain.com` or `first.last@domain.com` are **never** generated and labeled verified.
3. **Syntax & DNS MX verification (`server/services/emailVerifier.js`):**
   - Syntax is checked with `validator.isEmail`.
   - Domain mail acceptance can be checked on demand via Node's `dns.promises.resolveMx(domain)` (with a 4-second timeout).
   - The UI explicitly explains that **an MX record confirms only that the company's domain accepts mail—not that any individual founder's mailbox exists.**
4. **No invasive SMTP probing:** Reachout never initiates `VRFY`/`RCPT TO` SMTP handshakes against external mail servers.
5. **Status taxonomy:** `Publicly listed`, `Domain validated`, `Mailbox unconfirmed`, `Unavailable`, `User-provided`, and `Needs review`.

Without paid contact-enrichment APIs or manual direct outreach/warm introductions, verifying individual personal founder mailboxes reliably is not possible—and Reachout makes that boundary explicit.

---

### 4. Matching and personalisation

#### Weighted Matching Engine (`server/services/matchingEngine.js`)
Each startup is scored deterministically from `0` to `100` against the candidate's persisted `CandidateProfile`:

| Factor | Weight | How It Is Computed |
|---|---:|---|
| **Skills alignment** | 30% | Alias-normalized intersection between candidate skills/languages/frameworks/technologies and the startup's recorded `techSignals`. |
| **Projects & experience** | 25% | Matches candidate project descriptions/stacks and internships/work highlights against the startup's products, sector, and `techSignals`. |
| **Career role alignment** | 20% | Compares candidate `preferredRoles` against typical roles for the startup. |
| **Sector interest** | 15% | Matches candidate `preferredSectors` and `interests` against the startup's sector and description. |
| **Location preference** | 10% | Compares `preferredLocations` (including `Remote` / `India` flexibility and aliases like Bangalore/Bengaluru) against HQ and office locations. |

Every match returns:
- `overallScore`, `confidenceTier` (`High`, `Moderate`, or `Low (incomplete profile)`), and individual factor scores.
- `positiveSignals` citing exact matched skills, projects, roles, and sectors.
- `missingInformation` highlighting gaps on either the candidate's profile or company record.
- `explanation` derived strictly from those verified signals—never fabricated.

#### Deterministic Email Composer (`server/services/emailGenerator.js`)
The composer generates concise **80–130 word** drafts in pure JavaScript:
- Grounds the opening in the startup's actual `products` and `techSignals`.
- Grounds candidate credibility in their real `degree`, `university`, matched `skills`, and `projects` / `internships`.
- Avoids banned clichés (*"I hope this email finds you well"*, generic flattery, invented mutual interests).
- Supports multiple factual angles via `variantIndex` when clicking **Regenerate** and returns `evidenceUsed`, `candidateFactsUsed`, and `companyFactsUsed` so the user can audit every sentence.

---

### 5. Tools and AI used

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, React Router v6, Lucide React icons.
- **Backend & Database:** Node.js 20, Express.js 4, Mongoose 8, MongoDB, Helmet, Express Rate Limit, Multer 2, Validator.
- **Document Parsing:** `pdf-parse` (PDF text extraction) and `mammoth` (DOCX text extraction).
- **Email & Matching Logic:** **100% deterministic JavaScript** (`matchingEngine.js`, `emailGenerator.js`, `resumeParser.js`).
- **LLMs / External AI APIs used in runtime:** **None.** No OpenAI, Gemini, Groq, or Ollama dependency is required. `emailGenerator.js` uses a clean async function boundary so an optional LLM provider can be plugged in later without rewriting routes or UI components.

---

### 6. Tech stack and architecture

- **Frontend (`client/`):** Vite + React SPA communicating solely with the Express REST API (`/api/*`). No direct database access exists in the browser.
- **Backend (`server/` & `api/index.js`):** Modular Express application exported from `server/app.js` so `server/index.js` runs locally while `api/index.js` serves Vercel serverless functions cleanly with connection caching (`server/config/db.js`).
- **Database (MongoDB Atlas):** Collections for `Workspace`, `CandidateProfile`, `Company`, `Founder`, `SavedCompany`, `EmailDraft`, `OutreachRecord`, and `ActivityLog`.
- **Workspace Data Isolation (`server/middleware/workspaceAuth.js`):**
  - On first visit, `/api/workspace/init` generates a 256-bit cryptographically random token (`crypto.randomBytes(32)`).
  - Only the **SHA-256 hash** (`tokenHash`) is stored in MongoDB.
  - Every private read/write validates `x-workspace-token` against `tokenHash` and scopes all queries by `workspaceId`.
- **Security:** `helmet` HTTP headers, rate limiting (`express-rate-limit`) on sensitive routes (uploads, generation, workspace init/reset, MX checks), 5 MB upload cap + PDF/DOCX magic-byte verification, and server-side Demo Safety Mode enforcement returning `403 DEMO_SAFETY_BLOCKED` for any non-user recipient email.

---

### 7. Costs

Realistic cost estimate for researching **1,000 startup founders** (~400–500 startups), separating free/open-source paths from paid options (all commercial figures are **estimates** based on typical SaaS tiers and should be verified against current vendor pricing before procurement):

| Cost Category | Free / Open-Source Path | Paid / Commercial Path (Estimates) | Key Assumptions |
|---|---|---|---|
| **Data sourcing** | **$0** (official websites, GitHub, YC/accelerator directories, public press) | **$50–$200/mo** (estimated) for Crunchbase Pro / Tracxn / Dealroom exports | Assumes ~2–3 founders per startup (~400 startups for 1,000 founders). |
| **Email discovery** | **$0** (only publicly listed website/GitHub addresses; ~5–15% coverage) | **$49–$149/mo** (estimated) for Hunter.io / Apollo.io credit packs (~1,000–2,500 credits) | Direct founder emails are rarely public without commercial B2B enrichment. |
| **Email verification** | **$0** (syntax + Node `dns.resolveMx` domain check; does not verify individual mailboxes) | **$10–$30** (estimated) for bulk verification APIs (ZeroBounce / NeverBounce per 1,000 checks) | Avoids invasive SMTP probing from app servers. |
| **Human research & QA time** | **~80–120 hours** (~5–7 min/founder for reading bios, verifying sources, recording confidence) | **$800–$2,400** (estimated at $10–$20/hr for dedicated research ops) | Assumes manual source verification to prevent hallucinated roles/links. |
| **Infrastructure** | **$0/mo** (MongoDB Atlas M0 free tier 512 MB + Vercel Hobby tier) | **$20–$57/mo** (estimated: Vercel Pro ~$20 + MongoDB Atlas M10 ~$57 if scaling beyond free limits) | 1,000 founder docs + 500 company docs require < 10 MB of storage. |

---

### 8. Limitations and trade-offs

1. **Email availability:** Because Reachout refuses to guess email addresses, most curated founders currently show `Unavailable` for personal direct email. Users must either visit the listed careers/website channel or supply a verified email manually.
2. **Domain MX vs. mailbox existence:** MX checks confirm only domain mail routing, not whether a specific inbox exists or won't bounce.
3. **No automated sending:** Demo Safety Mode intentionally restricts test-sends to the user's own email via `mailto:` handoff; real outreach tracking relies on manual status updates.
4. **Resume parsing heuristics:** Regex and section-heading heuristics handle standard single-column PDF/DOCX resumes well, but multi-column designer PDFs or scanned image-only PDFs may miss fields—hence the mandatory review/edit step.
5. **Deterministic generation trade-off:** Template-free deterministic composition guarantees factual accuracy and zero API cost, at the trade-off of less stylistic variety than a fine-tuned LLM.
6. **Freshness:** Without scheduled automated crawlers, company funding stages and hiring signals reflect the `lastResearchedDate` snapshot (`2026-12-07`).

---

### 9. Beyond the product (brownie points)

Thoughtful future extensions (not yet implemented):
- **Live hiring signal ingestion:** Periodic public careers-page (Lever, Greenhouse, Ashby) polling to attach verified open internship links directly to matched startups.
- **Optional LLM polishing layer:** Pluggable provider behind `emailGenerator.js` with a strict post-generation fact-check verifying that every claimed skill, project, and product exists in the source JSON.
- **Authorized OAuth sending:** Opt-in Gmail/Microsoft Graph OAuth integration for sending reviewed drafts from the student's own inbox with thread-level reply detection.
- **Research freshness workflow:** Admin/reviewer queue flagging records older than 90 days as `Needs review`.
- **Follow-up cadence intelligence:** Context-aware 3–5 day follow-up draft suggestions referencing a new startup announcement or shipped candidate project.
