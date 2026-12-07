# Reachout — System Architecture

## High-Level Data Flow

```text
+-------------------------------------------------------------------------+
|                        React Frontend (client/)                         |
|  Vite + Tailwind CSS v4 + React Router + WorkspaceContext (localStorage |
|  holds cryptographic 256-bit workspace token only; no direct DB access) |
+------------------------------------+------------------------------------+
                                     │ HTTPS / REST JSON (+ x-workspace-token)
                                     ▼
+-------------------------------------------------------------------------+
|                    Express API (server/ & api/index.js)                 |
|                                                                         |
|  Middleware:                                                            |
|   - helmet() security headers                                           |
|   - express-rate-limit (general + sensitive action limiters)            |
|   - workspaceAuth (SHA-256 hash lookup -> req.workspaceId)              |
|                                                                         |
|  Domain Services:                                                       |
|   - resumeParser.js   : Multer memory upload -> pdf-parse / mammoth     |
|   - matchingEngine.js : 5-factor weighted scoring (30/25/20/15/10)      |
|   - emailGenerator.js : Deterministic 80-130w evidence-linked composer  |
|   - emailVerifier.js  : Syntax validation + dns.promises.resolveMx      |
+------------------------------------+------------------------------------+
                                     │ Mongoose ODM (cached serverless pool)
                                     ▼
+-------------------------------------------------------------------------+
|                        MongoDB Atlas Database                           |
|                                                                         |
|  Shared Catalog:      Company, Founder                                  |
|  Workspace-Isolated:  Workspace, CandidateProfile, SavedCompany,        |
|                       EmailDraft, OutreachRecord, ActivityLog           |
+-------------------------------------------------------------------------+
```

## Core Flows

1. **Workspace Isolation:**
   - First request invokes `POST /api/workspace/init`, returning a random 64-hex-character token stored in the client's `localStorage`.
   - MongoDB persists only `SHA-256(token)`. All user data (`CandidateProfile`, `SavedCompany`, `EmailDraft`, `OutreachRecord`, `ActivityLog`) requires a valid token and filters strictly by `workspaceId`.
2. **Resume Processing:**
   - `POST /api/profile/resume` validates file size (max 5 MB), MIME/extension, and PDF (`%PDF`) or DOCX (`PK`) magic bytes before extracting text and structured fields.
   - Results are returned for user review and editing prior to persisting via `PUT /api/profile`.
3. **Matching & Email Generation:**
   - `GET /api/companies` and `GET /api/companies/:slug` compute live match scores against the active workspace's `CandidateProfile`.
   - `POST /api/drafts/generate` synthesizes candidate facts, company signals, and founder role into an editable 80–130 word email with full source attribution.
4. **Demo Safety Mode:**
   - `POST /api/drafts/:id/test-send` verifies server-side that `recipientEmail === profile.email` and `confirmed === true`, returning `403` for any founder or third-party address.
