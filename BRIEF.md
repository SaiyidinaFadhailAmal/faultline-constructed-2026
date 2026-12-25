# BRIEF — ConstructEd 2026 (`FaultLine v2`)

> EdTech-Sniper Hybrid v2 lane (6 workflow docs: `HACKATHON_STATE.md`, `COMPETITION_DETAIL.md`, `BRIEF.md`, `EVAL_REPORT.md`, `SCORECARD.md`, `SUBMISSION.md`).

---

## 1. Quick Research (P2)

- **Field size:** ~187+ Devpost registrants → estimated **35–65 valid submissions** (sweet spot per `hackathon-win` benchmark). Prize slots: **3 overall cash prizes** (\$250 / \$150 / \$100; avg \$167).
- **Organizer intent (Observed — `construct-ed.org` & Devpost):** LeapOn targets the **"GPA vs. True Understanding Paradox"** — in the AI era, getting the right answer is free, yet deep conceptual mastery is collapsing. Three named directions: *Understand & Diagnose* (knowledge graphs, prerequisite maps, misconception classifiers), *Explain & Explore* (interactive visualizations/simulations), *Support & Empower* (adaptive scaffolding).
- **Judge signals (Observed/Inferred):** All 3 judges (**Premsankar Alwarsamy** — EM @ DocuSign / CMU CS; **Anshul Sharma** — Senior Manager AI & Data; **Abhay Mishra** — Founding Tech Staff @ Emulated) are senior technical builders grading a 50%-pedagogy rubric. They reward deterministic engineering rigor, quantitative ablations, and instant zero-friction UX — and reject shallow LLM tutor wrappers.
- **Crowded clusters (Avoid):** Generic AI chatbot tutors, PDF-to-flashcard/quiz apps, AI study planners, homework answer solvers.
- **White space (Aim here):** **Detecting broken mental models BEHIND numerically "right" answers (`FRAGILE RIGHT`)**, tracing them 1–2 hops upstream on a deterministic Prerequisite DAG, falsifying them visually with an interactive counterexample, and enforcing a deterministic **0.0% Answer-Leak Firewall**.

---

## 2. Ideas & V1 → V2 Iteration (P3 — Approved)

> Assumptions: field 35–65 · 3 slots · avg cash \$167 · pre-code ceiling ≤ 9.0 (Prototype ≤ 8.5).

| Criterion (Weight) | 🛡️ 1. `SocraticGate` | 🚀 2. `FeynmanFlip` | 🎯 3A. `FaultLine v1` | 🏆 3B. **`FaultLine v2` (Selected)** |
|---|---:|---:|---:|---:|
| Educational Problem (30%) | 8.0 | 8.3 | 8.7 | **9.0** |
| Creativity & Originality (25%) | 7.4 | 8.8 | 8.4 | **9.0** |
| Solution / Prototype (25%) | 8.2 | 7.8 | 8.2 | **8.4** *(pre-code cap ≤ 8.5)* |
| Evaluation & Planning (20%) | 7.8 | 7.6 | 8.7 | **9.0** |
| **Weighted Score (Projected)** | **7.86** | **8.16** | **8.50** | **8.85** *(target post-genjot: **9.36**)* |
| **Win % (Any / 1st)** | 10% / 3% *(self)* | 12% / 4% *(self)* | 14% / 5% *(self)* | **17% / 6%** *(self)* → **37% / 14%** *(fresh 9.35)* |
| Right-Answer Removal Test | Pass | Pass | Pass | **Pass (core thesis)** |
| Honest Weakness | Crowded Socratic-bot cluster | Hard to evaluate quantitatively | Only triggers on wrong answers; 4 subjects too thin | Custom free-text outside the 12-schema ontology relies on AI fallback (honestly disclosed). |

---

## 3. Lean PRD & Locked Product Core (P4 — Locked)

| Field | Value |
|---|---|
| **Product Core** | **FaultLine** — A *Beyond-the-Right-Answer* Diagnostic Lab that stress-tests both **wrong steps** and **numerically "right" answers (`FRAGILE RIGHT`)**, traces hidden misconceptions 1–2 hops upstream on a 28-node Prerequisite DAG, falsifies them with interactive visual counterexamples, and coaches repair behind a deterministic **0.0% Answer-Leak Firewall**. |
| **Target User & Painful Moment** | High-school & early-university STEM/CS students (and teachers/tutors) in the AI era who pass homework and quizzes with correct final answers — yet fail exams and advanced courses because hidden prerequisite misconceptions went undetected. |
| **Flagship Loop** | Student/Judge picks 1-click case (or pastes custom Algebra/Calculus/CS work) → Deterministic Engine checks each step; if answer is **right**, fires an **Adversarial Boundary Perturbation Probe** → Exposes `FRAGILE RIGHT` or `MISCONCEPTION` → Lights up upstream broken root node in **28-Node Prerequisite DAG** + **Interactive Visual Counterexample** → Student completes 1 **Zero-Leak Socratic Micro-Transfer Challenge** → Stamp flips to **`TRUE MASTERY`** + **Diagnostic Audit Receipt** updates. |
| **Right-Answer Removal Test** | Hiding the final answer is the *entire architectural foundation* enforced by `src/engine/leakGuard.ts`. |
| **Target Tracks & Themes** | `App / Software Development` + `Machine Learning / AI Workflow` (with embedded Prerequisite Curriculum Graph) · Primary Theme: `Understand & Diagnose` + Closed-Loop `Explain & Explore` & `Support & Empower`. |
| **Measured Numbers (Real in P7.5)** | (1) **0.0% Answer-Leakage Rate** across 40 benchmark cases vs Vanilla LLM baseline; (2) **Fragile-Right Detection Recall** & **Upstream Prerequisite Accuracy** on `eval/misconception_bench_v1.json`; (3) `<120ms` preset response & `<2s` live custom latency. |

### Must-Have Scope (for Demo & Freeze)
- [ ] **Split Diagnostic Workbench (`/`)**: 6 curated 1-click cases (3 `FRAGILE RIGHT` + 3 `MISCONCEPTION` across Algebra/Calculus & CS Logic) + `Paste Your Own Work` live custom tab.
- [ ] **Obsidian Instrument Stage (`#0f0e0c`)**: Synchronized 3-mode stage: *(1) Step X-Ray & Interactive Perturbation Probe*, *(2) Interactive 28-Node Prerequisite DAG (SVG)* highlighting upstream broken root, *(3) Interactive Visual Counterexample Sandbox* (live slider/input plotting mathematical curve/area divergence or CS execution call-stack trace).
- [ ] **Right Diagnostic Inspector**: Rotated rubber stamp (`FRAGILE RIGHT` / `MISCONCEPTION` / `TRUE MASTERY`), Serrated **Diagnostic Audit Receipt** (misconception code, literature citation, root prerequisite, `ZERO-LEAK VERIFIED`, latency ms), 3-tier Zero-Leak Socratic Repair hints, and interactive **Micro Transfer Check** that upgrades verdict to `TRUE MASTERY`.
- [ ] **Deterministic Core + Constrained AI (`P6–P7`)**: `mathjs` symbolic verifier, safe CS logic tracer, 28-node DAG BFS root-cause locator, 3-layer `leakGuard.ts`, Gemini 2.5 Flash structured pipeline with graceful deterministic fallback.
- [ ] **Pedagogical Evaluation Lab (`/evaluation` + `npm run eval:bench` in `P7.5`)**: 40-case benchmark × 3-way ablation (`Vanilla LLM` vs `Deterministic Only` vs `FaultLine Hybrid`) with SVG chart + `Show the numbers` raw table, 3 Honest Failure Modes, and Hake Normalized Gain Classroom RCT protocol.
- [ ] **Optional Consent-First Pilot (`/pilot`)**: 3-item Pre-Probe → Repair → Transfer session with anonymous JSON export.

### Won't-Have (Cut for 4.5-Day Velocity)
- User authentication / accounts / OAuth / database migrations (zero login wall for judges).
- OCR image-upload handwriting scanning (unnecessary fragility; crisp text/expression + code editor + 1-click presets wins the 2-minute demo).
- Multi-subject sprawl beyond Algebra/Calculus Foundations + CS Logic Tracing.

### Stack & API Contract (`src/lib/types.ts`)
- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS v4 + `mathjs` + `@google/genai` + `lucide-react` · Tests: `vitest` + `@playwright/test` · Hosting: **Vercel (single project)**.

| Method & Path | Request | Response | Used By |
|---|---|---|---|
| `POST /api/diagnose` | `{ presetId?, domain, problemPrompt, studentWork, studentAnswer, perturbationAnswer? }` | `DiagnosticReport` (verdict, steps, perturbationProbe, misconception, prerequisiteGraph, counterexampleLab, socraticRepair, auditReceipt) | `/` Workbench |
| `POST /api/verify-transfer` | `{ reportId, misconceptionCode, transferAnswer }` | `{ passed: boolean, verdict: Verdict, feedback: string, leakAudit: LeakAudit }` | `/` Repair Card |
| `GET /api/evaluation` | — | `BenchmarkReport` (loaded from `evidence/pedagogy-benchmark.json`, or labelled mock preview in P5) | `/evaluation` |
| `GET /api/health` | — | `{ status, deterministicEngine, aiProvider, mode, cacheEntries, timestamp }` | Smoke test & Judges |

### Milestones (WIB)
- **H1 (24 Des):** P0–P4 complete + P5 scaffold & UI build
- **H2 (25 Des):** G3 UI approval + **Vercel Frontend Preview Deploy**
- **H3 (26 Des):** P6–P7.5 Backend, Gemini Hybrid, LeakGuard, 40-case `eval:bench` + `EVAL_REPORT.md`
- **H4 (27 Des):** P8–P10 `npm run verify`, Prod Deploy, 4-Lens Adversarial Audit + `genjot` → **Freeze 23:00 WIB**
- **H5 (28–29 Des 06:45 WIB):** P11 Write-up, 16:9 Thumbnail, 2:15 Demo Video, Pre-Submit Checklist & **Submit D-6h**

---

## 4. Compact UI Plan (`ui-ux-gacor`, P5)

- **Art direction:** Tactile Warm-Archival Diagnostic Lab — **Academic · Clinical · Tactile** · Palette: `#f6f1e7` Warm Paper, `#fffdf8` Surface, `#121110` Carbon Ink, `#0f0e0c` Obsidian Instrument Stage, `#ffb020` Chisel-Tip Amber Highlighter, `#2f6b45` Forest Mastery, `#a3241a` Crimson Misconception.
- **Typography:** `Bricolage Grotesque` (H1/H2/wordmark/KPI numerals) · `Archivo` (body/nav/buttons) · `Martian Mono` (strictly machine codes, coordinates, stamps, receipts, JSON, traces).
- **First 10 seconds:** Above the fold opens directly on the **Hero + 1-Click Preset Strip + Split Diagnostic Workbench** with the flagship **`FRAGILE RIGHT`** case (`√(x²) = x` at `x = 4`) ready to stress-test with ONE click — zero login, zero scroll required to feel the core magic.
- **Key screens & states:**
  1. `/` — Diagnostic Lab (Hero + Split Obsidian Stage & Audit Receipt Inspector + Methodology Band + 12-Misconception Matrix + CTA).
  2. `/evaluation` — Editorial `max-w-3xl` Benchmark & Method Spec (3-Way Ablation SVG Chart + `Show the numbers` toggle + Failure Modes + RCT Protocol).
  3. `/pilot` — Clean Light-Only Framed 5-Minute Pilot Workspace (`max-w-6xl`, consent gate, 3-item Pre→Repair→Transfer flow, JSON export).
- **Mock contract (P5):** `src/lib/api.ts` behind `NEXT_PUBLIC_USE_MOCK=true` returning synchronous cached presets (zero tab-switch skeleton flash!) plus simulated realistic latency on custom analysis, clearly badged `P5 Mock Preview` until P7 flips to live hybrid API.
