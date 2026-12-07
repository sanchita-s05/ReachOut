# Reachout — Startup & Email Research Report

**Date of Research:** `2026-12-07`  
**Seed Source:** `server/seed/seedData.js` (persisted via `npm run seed` into MongoDB collections `companies` and `founders`)

---

## 1. Researched Counts (Exact Database Totals)

| Metric | Exact Count |
|---|---:|
| **Companies researched** | **28** |
| **Founders researched** | **58** |
| **Startups with verified official websites & source links** | **28** |
| **Startups with verified public careers portals (`hiringVerified: true`)** | **5** |
| **Startups with secondary/unverified hiring signals (`hiringVerified: false`)** | **23** |

### Sector Breakdown (28 Startups)

| Sector | Companies |
|---|---:|
| Enterprise Software | 5 |
| Developer Tools | 5 |
| Fintech | 5 |
| AI & Machine Learning | 3 |
| Cybersecurity | 3 |
| Climate Technology | 3 |
| Healthtech | 2 |
| Consumer Technology | 2 |

---

## 2. Sources Used

Research prioritized verifiable public sources without violating terms of service or scraping restricted networks:
1. **Official company websites & product pages** (e.g., `sarvam.ai`, `neysa.ai`, `atomicwork.com`, `rocketlane.com`, `postman.com`, `browserstack.com`, `razorpay.com`, `sprinto.com`).
2. **Official engineering blogs & open-source repositories** (e.g., `github.com/sarvamai`, `github.com/signoz/signoz`, `github.com/appsmithorg/appsmith`, `github.com/hasura/graphql-engine`, Razorpay Engineering, Wingify Engineering, Smallcase *Making smalltalk*).
3. **Public careers portals** (e.g., Wingify Careers, Postman Careers, BrowserStack Careers, Razorpay Jobs, Sprinto Lever board).
4. **Credible secondary startup publications & directories** where primary sites omitted founding dates or funding stages (e.g., Y Combinator directory, Together Fund portfolio, TechCrunch, Entrackr, Inc42, Wikipedia).

---

## 3. Research Methodology

For each startup:
- Verified company identity, headquarters, products, and technology signals from primary websites, blogs, or GitHub repositories.
- Recorded only verifiable founder names and roles; omitted unverified titles or personal social URLs.
- Stored clickable `sourceUrls` and `lastResearchedDate` (`2026-12-07`) on every record.
- Separated `hiringVerified: true` (direct verified careers portal) from `hiringVerified: false` (broader growth/community context without a verified open-role URL).

---

## 4. Confidence Distribution

### Company Records (`28` total)
| Confidence Level | Count |
|---|---:|
| Verified from an official source | 24 |
| Supported by a credible secondary source | 4 |
| Publicly listed but not independently verified | 0 |
| Inferred from available evidence | 0 |
| Unavailable | 0 |
| Needs review | 0 |

### Founder Records (`58` total)
| Confidence Level | Count |
|---|---:|
| Verified from an official source | 56 |
| Supported by a credible secondary source | 2 |
| Publicly listed but not independently verified | 0 |
| Inferred from available evidence | 0 |
| Unavailable | 0 |
| Needs review | 0 |

---

## 5. Email Availability Breakdown & Missing Information

| Field / Status | Count | Notes |
|---|---:|---|
| Founder personal email: **Publicly listed** | **0** | None of the 58 founders publish a direct personal inbox on official public company pages. |
| Founder personal email: **Unavailable** | **58** | Marked transparently as `Unavailable`; guessed patterns are strictly prohibited. |
| Companies with public general/support emails noted | **4** | `contact@sarvam.ai`, `support@signoz.io`, `support@appsmith.com`, `support@hasura.io` (documented in notes, not mislabeled as personal founder inboxes). |
| Founder backgrounds populated | **58 / 58** | All 58 founders include verified public background summaries. |
| Personal LinkedIn URLs stored | **0 / 58** | Omitted intentionally to avoid LinkedIn scraping or guessing personal profile slugs; verified official site/GitHub URLs are stored in `publicProfileUrl`. |

On-demand domain MX validation (`POST /api/founders/:id/check-domain`) uses Node's `dns.promises.resolveMx` to check whether a company's domain accepts email (`Domain validated`), while explicitly informing users that MX records do not prove an individual mailbox exists.

---

## 6. Limitations

- **Direct founder inbox gap:** Early-stage and growth-stage Indian startup founders rarely publish direct email addresses on official websites. Accessing personal work emails at scale requires either warm introductions, manual verification via public developer commits/talks, or paid contact-enrichment providers.
- **Point-in-time snapshot:** All funding stages, hiring signals, and leadership titles reflect public data verified as of `2026-12-07`.
- **Demo Safety Mode:** Even if a user manually adds a founder email, outbound founder emailing is intentionally disabled in the live demo; test-sends are restricted to the user's own saved email address.
