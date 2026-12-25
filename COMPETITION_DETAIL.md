# COMPETITION_DETAIL — ConstructEd 2026

> Source of truth for rules. Accessed on 2026-12-24 WIB. Re-check official pages before feature freeze (27 Dec) and before submitting (29 Dec).

## 1. Identity

| Field | Value |
|---|---|
| Event | ConstructEd 2026: Build beyond the right answer to construct a new educational future |
| Organizer / sponsors | LeapOn (`construct-ed.org` / `leapon.org`) |
| Platform & URL | Devpost — https://constructed-2026.devpost.com/ |
| Format | Online (Global) |
| Theme | Educational technology, conceptual understanding, tackling learning barriers ("Build beyond the right answer") — 3 thematic directions: *Understand and Diagnose*, *Explain and Explore*, *Support and Empower* |
| Registration status | Pending user registration on Devpost |

## 2. Timeline (UTC → WIB)

| Milestone | PST (Official) | UTC | WIB (UTC+7) | Days left (from 24 Dec 15:50 WIB) |
|---|---|---|---|---|
| Build window starts | Dec 8, 2026 4:00 PM PST | Dec 9, 2026 00:00 UTC | Dec 9, 2026 07:00 WIB | Started |
| **Submission deadline** | **Dec 28, 2026 9:45 PM PST** | **Dec 29, 2026 05:45 UTC** | **Tue Dec 29, 2026 12:45 WIB** | **~4.8 days** |
| Public voting | Dec 29, 10:00 AM – Dec 30, 3:00 PM PST | Dec 29, 18:00 – Dec 30, 23:00 UTC | Dec 30, 01:00 – Dec 31, 06:00 WIB | — |
| Formal judging | Dec 29, 7:00 PM – Dec 31, 3:00 PM PST | Dec 30, 03:00 – Dec 31, 23:00 UTC | Dec 30, 10:00 – Jan 1, 06:00 WIB | — |
| Winners announced | Dec 31, 2026 7:00 PM PST | Jan 1, 2027 03:00 UTC | Jan 1, 2027 10:00 WIB | — |

Post-deadline commits allowed: assume **NO** (stricter reading; freeze repo on submitted commit hash before D-6h).

## 3. Eligibility and team

- Who can enter: "Students only (ages 13 and older). Companies and professional organizations are excluded." — https://constructed-2026.devpost.com/rules
- Team size: Solo or student team allowed (solo confirmed eligible).
- Country / age / student restrictions: Global (all countries/territories subject to standard US trade/embargo exceptions — Indonesia `ID` eligible).
- One entry per team: One focused flagship entry targeting overall cash prizes.

## 4. Tracks and prizes

| Track / prize | Cash vs Credits | Est. field | Specific requirements | Can our one entry target it? |
|---|---|---|---|---|
| 1st Place (Overall) | \$250 Cash | ~35–65 valid subs (from ~187+ registrants) | Overall judging across all suggested tracks | Yes |
| 2nd Place (Overall) | \$150 Cash | ~35–65 | Overall judging | Yes |
| 3rd Place (Overall) | \$100 Cash | ~35–65 | Overall judging | Yes |

Suggested brainstorming tracks (not prize-locked): *App / Software Development*, *Machine Learning or AI Workflow*, *Curriculum Creation*, *Project Proposal*.
Our entry combines **App / Software Development + Machine Learning / AI Workflow** with an embedded **28-Node Micro-Curriculum Prerequisite Ontology**.
Total realistic prize slots: **3** · Target field: **35–65**.

## 5. Judging criteria

| Criterion | Weight | Official focus | Proof that wins full marks |
|---|---|---|---|
| **Clarity and Significance of Educational Problem** | **30%** | Clearly identify a specific learning barrier/problem and explain its significance ("beyond the right answer"). | Explicit framing of the AI-era *Illusion of Competence / Fragile-Right* crisis + cognitive-science citations (Booth et al., Tall & Vinner, Sorva) + live 5-second demonstration of a right answer failing a boundary probe. |
| **Creativity and Originality** | **25%** | Uniqueness and innovation of approach beyond standard EdTech/chatbot tools. | *Fragile-Right Perturbation Stress-Tester* + *28-Node Upstream Prerequisite DAG* + *Visual Counterexample Falsifier* + *Deterministic Answer-Leak Firewall*. |
| **Quality of Solution or Prototype** | **25%** | Craft, reliability, usability, and rigor of the built application/workflow. | Single-Vercel live URL (no login wall, `<120ms` presets + custom live mode), `ui-ux-gacor` tactile lab UI, mobile 390px polish, `/api/health`, `npm run verify` green. |
| **Depth of Evaluation and Planning** | **20%** | Assessment, validation (simulation tests, metric tracking, structured experimentation), and realistic future roadmap. | Reproducible 40-case benchmark (`npm run eval:bench`) with 3-way ablation (`evidence/pedagogy-benchmark.json`), `/evaluation` interactive chart, 3 honest failure modes, and pre-registered Classroom RCT Hake Gain protocol (+ optional real `/pilot` run). |

Judging process: Async Devpost review by 3-judge panel + Public Voting window (Dec 30–31 WIB).

## 6. Submission requirements

| Item | Requirement | Notes |
|---|---|---|
| Project Write-up (Devpost Story) | **MANDATORY** (only universal required item) | Must cover educational problem & inspiration, solution & creation process, challenges & future plans. Structure directly around 30/25/25/20 weights. |
| Public GitHub Repository | Strongly recommended for App / AI tracks | Public repo, MIT license, clean README, zero secrets in history. |
| Live Prototype URL | Strongly recommended | Vercel live URL, accessible incognito + mobile, alive through Jan 1, 2027. |
| Demo Video | Strongly recommended | YouTube/Vimeo public/unlisted, target **2:15**, opens on the `FRAGILE RIGHT` outcome in the first 5 seconds. |
| Cover Thumbnail (16:9) | Gallery card visibility (Judging + Public Voting) | 1280×720+, crisp at ~300px width. |

## 7. Mandatory and recommended technology

| Resource | Status | What it is | Notes |
|---|---|---|---|
| Mandatory Sponsor API | **None** | Open stack | Replaces Sponsor Removal Test with **Right-Answer Removal Test**. |
| Google Gemini API (`@google/genai`, `gemini-2.5-flash`) | Optional (our chosen AI orchestrator) | Structured JSON reasoning & Socratic coaching | Strict deterministic fallback so demo never dies if quota expires during judging. |

## 8. Hosting and deploy requirements

- Required platform: None (open).
- Chosen platform: **Vercel** (single Next.js project — zero Railway cold start, zero sleeping DB during Dec 30–Jan 1 judging).
- Must stay live until: at least **January 5, 2027** (buffer past Jan 1 winner announcement).

## 9. Allowed and forbidden

| Topic | Policy | Source |
|---|---|---|
| Pre-existing work | Brand-new ideas, existing projects, or works-in-progress are allowed. Disclose clearly. | constructed-2026.devpost.com |
| AI tools and coding agents | Explicitly **permitted** (Codex, Claude Code, Antigravity, etc.). Disclosure encouraged; no penalty. | constructed-2026.devpost.com/rules |
| Mock data | Allowed during early prototyping; clearly label cached/synthetic benchmark vs live runs. | Hackathon truthfulness contract |
| Code of conduct | Original work only; zero plagiarism or fabricated user/evaluation metrics. | Devpost standard rules |

## 10. Disqualifiers

- Non-student or under age 13 participant.
- Corporate/professional organization submission.
- Plagiarism or fabricated claims/metrics.

## 11. Judges

| Name | Role / Background (Public Professional Info) | Likely to Reward |
|---|---|---|
| **Premsankar Alwarsamy** | Engineering Manager @ DocuSign · CMU School of Computer Science (`Class of 2014`) | Clean deterministic systems architecture, verifiable tests, zero fragile prompt magic, tight problem scoping. |
| **Anshul Sharma** | Senior Manager · AI & Data Leader · STEM/AI Devpost Judge | Quantitative ablation benchmarks, multi-stage AI workflow rigor, honest failure analysis, measurable learning impact. |
| **Abhay Mishra** | Founding Member of Technical Staff @ Emulated · Full-Stack Builder & Devpost Judge | Blazing fast live UX, unmistakable 10-second aha moment, zero login wall, crisp mobile responsiveness. |

## 12. Open questions (stricter interpretation applied)

| Question | Why it matters | Blocking? | Assumption used |
|---|---|---|---|
| Exact public voting weight vs formal judging | Determines whether visual polish & shareability matter alongside deep tech | No | Treat formal rubric (30/25/25/20) as primary AND design gallery thumbnail + 10s UX for peer voters too. |
| Exact video cap | Devpost standard is usually 2–3 min | No | Keep demo video tight at **2:15** (fits both 2:30 and 3:00 caps). |

## 13. Sources (accessed 2026-12-24 WIB)

- https://constructed-2026.devpost.com/ — Overview, timeline, judging criteria, prizes, tracks
- https://constructed-2026.devpost.com/rules — Eligibility, AI-tool policy
- https://construct-ed.org/ — LeapOn / ConstructEd mission & 3 core themes
