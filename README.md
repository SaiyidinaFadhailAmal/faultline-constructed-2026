<div align="center">

# FaultLine

### X-raying hidden misconceptions behind "right" answers via upstream prerequisite graphs, live `mathjs` counterexamples, and a deterministic 0.0% answer-leak firewall.

[![Live Demo](https://img.shields.io/badge/Live%20App-Vercel%20Production-0d0e0d?style=for-the-badge&logo=vercel&logoColor=e4f85b)](https://faultline-constructed-2026-delta.vercel.app)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-Watch%20on%20YouTube-c8232c?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/7s7M_lwnC3w)
[![55-Case Eval](https://img.shields.io/badge/55--Case%204--Way%20Eval-100%25%20Fragile%20%7C%200%25%20Leak-e4f85b?style=for-the-badge&labelColor=0d0e0d)](https://faultline-constructed-2026-delta.vercel.app/evaluation)
[![Brier Pilot](https://img.shields.io/badge/Calibration%20Pilot-Brier%20%26%20Hake%20Gain-0d0e0d?style=for-the-badge)](https://faultline-constructed-2026-delta.vercel.app/pilot)
[![Vitest](https://img.shields.io/badge/Tests-35%2F35%20Passing-157a43?style=for-the-badge)](tests/engine.test.ts)
[![License](https://img.shields.io/badge/License-MIT-0d0e0d?style=for-the-badge)](LICENSE)

**Built for [ConstructEd 2026: Build beyond the right answer](https://constructed-2026.devpost.com/)**

[Live App](https://faultline-constructed-2026-delta.vercel.app) · [Watch 1:37 Demo Video](https://youtu.be/7s7M_lwnC3w) · [55-Case Evaluation Lab](https://faultline-constructed-2026-delta.vercel.app/evaluation) · [5-Min Calibration Pilot](https://faultline-constructed-2026-delta.vercel.app/pilot) · [Health Telemetry](https://faultline-constructed-2026-delta.vercel.app/api/health) · [Full Eval Report](EVAL_REPORT.md)

<br />

<a href="https://youtu.be/7s7M_lwnC3w">
  <img src="evidence/cover-thumbnail.png" alt="FaultLine — Beyond the Right Answer (Click to Watch 1:37 Demo Video)" width="100%" />
</a>

</div>

---

## Table of Contents

1. [The Educational Problem (Grounded in *PNAS* Research)](#1-the-educational-problem-grounded-in-pnas-research)
2. [Visual Product Tour (Screenshots)](#2-visual-product-tour-screenshots)
3. [Verify in 2 Minutes (Judge Walkthrough)](#3-verify-in-2-minutes-judge-walkthrough)
4. [5-Layer Hybrid Architecture](#4-5-layer-hybrid-architecture)
5. [12 Research-Backed Misconception Schemas & 28-Node DAG](#5-12-research-backed-misconception-schemas--28-node-dag)
6. [Verified 55-Case 4-Way Fair Ablation (29-Edge DAG Parity)](#6-verified-55-case-4-way-fair-ablation-29-edge-dag-parity)
7. [Security, Zero-Leak Firewall & Integrity Guarantees](#7-security-zero-leak-firewall--integrity-guarantees)
8. [API Reference](#8-api-reference)
9. [Repository Structure & Local Setup](#9-repository-structure--local-setup)
10. [What's Real vs. Cached / Protocol & Honest Limits](#10-whats-real-vs-cached--protocol--honest-limits)
11. [Demo Video](#demo-video)
12. [AI-Tool & Prior-Work Disclosure](#12-ai-tool--prior-work-disclosure)

---

## 1. The Educational Problem (Grounded in *PNAS* Research)

In the AI era, getting the **"right answer"** has become virtually free — and the resulting learning damage is now empirically documented.

In a landmark Wharton / *PNAS* randomized field study of ~1,000 high-school mathematics students (*"Generative AI Without Guardrails Can Harm Learning: Evidence from High School Mathematics"*, Bastani et al.):
- Students using an unfettered AI tutor (`GPT Base`) boosted practice homework scores by **+48%**, **yet performed 17% worse on unassisted closed-book exams** once AI access was removed.
- Crucially, even a prompt-guarded hint tutor (`GPT Tutor`) only erased the −17% drop **without outperforming traditional controls**.

**Why?** Traditional graders and AI homework tutors share a structural blind spot: **they only intervene when the final answer is wrong.** When a learner produces a numerically right answer via fragile shortcuts, lucky cancellations, or AI copy-pasting — such as assuming $\sqrt{x^2} = x$ when $x = 4$, cancelling $(x-2)$ at $x = 5$, or writing `if (n === 1)` tested only on `fact(3)` — existing tools award `100% Correct` and cement an **Illusion of Competence** (*Tall & Vinner, 1981; Booth et al., 2014; Sorva, 2013*).

**FaultLine** goes literally *"beyond the right answer"*:
- Classifies work into **3 epistemic states** (`TRUE MASTERY`, `FRAGILE RIGHT`, `MISCONCEPTION`) with **0% false positives** on valid work.
- Stress-tests even **numerically right answers** using **Adversarial Boundary Perturbation Probes**.
- Traces surface errors **1–2 hops upstream** on a **28-node / 29-edge acyclic Prerequisite DAG** to pinpoint the true foundational break.
- Replaces text-wall lectures with **interactive live `mathjs` & call-stack/heap visual counterexamples**.
- Enforces **0.0% answer leakage** across Socratic hints via a deterministic **3-Layer Answer-Leak Firewall**.

---

## 2. Visual Product Tour (Screenshots)

### 2.1 Fragile-Right Workbench & Boundary Perturbation Probe
*Default preset `√(x²) = x` at `x = 4`: the final answer (`4`) is right, yet FaultLine flags Step 1 (`FRAGILE`), triggers an adversarial probe at `x = −4`, and prints a tactile **Diagnostic Audit Receipt**.*

![FaultLine Fragile-Right Workbench](evidence/screenshots/01-workbench-fragile-right.png)

### 2.2 28-Node / 29-Edge Upstream Prerequisite DAG
*Interactive acyclic directed graph (18 Math + 10 CS nodes, plus `<640px` swipeable mobile mode) tracing symptom `N07` (`Piecewise |x|`) upstream to root foundation `N05` (`Principal √`).*

![28-Node Prerequisite DAG](evidence/screenshots/02-prereq-dag-28-nodes.png)

### 2.3 Visual Counterexample Falsifier → Zero-Leak Hint → `TRUE MASTERY`
*Clicking `Trigger Break (-4)` exposes the exact visual contradiction (`−4` vs `+4`). Tiered Zero-Leak hints guide repair, and solving the server-graded Isomorphic Transfer Check flips the receipt stamp live to **`TRUE MASTERY`**.*

![Visual Counterexample and True Mastery](evidence/screenshots/03-counterexample-divergence.png)

### 2.4 Live Custom `mathjs` Diagnosis & Dynamic Expression Plotting
*Paste any custom expression (e.g. `Expand (m + 4)^2.` → `m^2 + 16`): FaultLine's deterministic `mathjs` core verifies symbolically in `17ms`, computes an in-bounds counterexample (`x = 3`), and plots the exact live discrepancy (`25` vs `49`) with `0` leaks.*

![Custom Live mathjs Plotter](evidence/screenshots/04-custom-live-mathjs.png)

### 2.5 Fair 55-Case 4-Way Ablation Lab (`/evaluation`) & Brier Calibration Pilot (`/pilot`)

<table>
  <tr>
    <td width="50%">
      <img src="evidence/screenshots/05-evaluation-55x4-ablation.png" alt="55-Case 4-Way Fair Ablation Lab" />
      <br />
      <sub><strong>/evaluation:</strong> Live machine-generated 55-case 4-way benchmark comparing Vanilla LLM, Socratic LLM (+ full 28-node/29-edge DAG), Det. Only, and FaultLine Hybrid.</sub>
    </td>
    <td width="50%">
      <img src="evidence/screenshots/06-pilot-brier-hake.png" alt="Brier Illusion-of-Competence Calibration Pilot" />
      <br />
      <sub><strong>/pilot:</strong> Consent-first Brier Illusion-of-Competence overconfidence calibration + embedded live Counterexample Sandbox + Hake Normalized Gain telemetry.</sub>
    </td>
  </tr>
</table>

### 2.6 Mobile 390px Responsive Craft (`0px` Horizontal Overflow)

<p align="center">
  <img src="evidence/screenshots/07-mobile-390px.png" alt="FaultLine Mobile 390px View" width="320" />
</p>

---

## 3. Verify in 2 Minutes (Judge Walkthrough)

1. **Open the live app** (zero login, zero signup friction): https://faultline-constructed-2026-delta.vercel.app
2. **Experience the 10-second `FRAGILE RIGHT` hook:** On the default `√(x²) = x` (`x = 4`) preset, click **`It returns −4 because square root undoes the square`** inside the boundary probe.
3. **Trace the root cause:** Click **`2 · Prereq DAG`** to inspect the 28-node directed graph tracing `N07 → N05` (`Principal √`).
4. **Falsify visually:** Click **`3 · Counterexample`** → **`Trigger Break (-4)`** to watch the curve split (`−4` vs `4`).
5. **Verify zero-leak repair:** Open **`Tier 1`** hint (`0/3` leaks verified), then answer the **Isomorphic Transfer Check** (`|a − 2|`, graded strictly server-side via `POST /api/verify-transfer`) to watch the serrated receipt stamp flip live to **`TRUE MASTERY`**.
6. **Test custom work & 0% false positives:** Click **`Paste Your Own Work`** →
   - Enter `Expand (m + 4)^2.` / `m^2 + 16` → run X-Ray → switch to **`3 · Counterexample`** → **`Trigger Break (3)`** (`Student: 25` vs `True: 49`, live `mathjs` custom plot!).
   - Click **`Load Valid Work (TRUE MASTERY)`** → run X-Ray → confirms clean **`TRUE MASTERY`** (`ROOT: CLEAR`, `0 gaps`, zero false positives!).
7. **Inspect scientific proof:** Visit [`/evaluation`](https://faultline-constructed-2026-delta.vercel.app/evaluation), [`/pilot`](https://faultline-constructed-2026-delta.vercel.app/pilot), and [`/api/health`](https://faultline-constructed-2026-delta.vercel.app/api/health).
8. **Run locally:** `npm install && npm run verify` (`tsc --noEmit` + **35/35 Vitest tests** + `next build`).

---

## 4. 5-Layer Hybrid Architecture

FaultLine passes the **Right-Answer Removal Test**: even with the LLM offline, Layers 1–3 and Layer 5 execute deterministically in `<10ms`. Gemini (`gemini-3.1-flash-lite`) is strictly scoped to unmatched/pure-prose escalation and is always scrubbed by Layer 5 before reaching learners.

```mermaid
flowchart LR
  IN["Student Work<br/>(Math Steps or Code)"] --> L1["Layer 1: Deterministic Core<br/>mathjs.compile / derivative<br/>+ Safe Zero-Eval CS Tracer"]
  L1 -->|Valid on all boundaries| TM["TRUE MASTERY<br/>0% FPR · 0 Gaps"]
  L1 -->|Matched Symbolic/Code| L2["Layer 2: Mode Router<br/>Wrong-Step vs. Fragile-Right<br/>Boundary Perturbation Probe"]
  L1 -->|Unmatched Verbal/OOD| L4["Layer 4: Tiered AI Escalation<br/>gemini-3.1-flash-lite JSON Schema<br/>(Graceful Offline Fallback)"]
  L4 --> L2
  L2 --> L3["Layer 3: 28-Node / 29-Edge DAG<br/>BFS 1–2 Hop Upstream<br/>Root-Cause Localization"]
  L3 --> L5["Layer 5: 3-Layer LeakGuard Firewall<br/>1) mathjs Symbolic Equiv<br/>2) Normalized Token/Patch Block<br/>3) Guaranteed Zero-Leak Rewrite"]
  L5 --> UI["Visual Counterexample Lab<br/>+ Serrated Audit Receipt<br/>+ Server-Only Transfer Check"]
```

---

## 5. 12 Research-Backed Misconception Schemas & 28-Node DAG

Validated acyclic (`validateOntologyIntegrity()` in `src/engine/prerequisiteDag.ts`: 28 nodes, 29 directed edges, 0 cycles, 12 verified root→symptom paths):

| Code | Domain | Verdict Mode | Misconception Name | Upstream Root → Symptom | Research Grounding |
|---|---|---|---|---|---|
| `ALG-01` | Algebra | `FRAGILE_RIGHT` | Principal Root / Absolute-Value Blindness | `N05` (Principal √) → `N07` | Tall & Vinner (1981) |
| `ALG-02` | Algebra | `FRAGILE_RIGHT` | Domain-Blind Rational Cancellation | `N03` (Zero Div.) → `N09` | Booth et al. (2014) |
| `ALG-03` | Algebra | `MISCONCEPTION` | Freshman's Dream (Linearity Overgeneralization) | `N02` (Distributive) → `N06` | Booth et al. (2014) |
| `ALG-04` | Algebra | `MISCONCEPTION` | Negative Sign Distribution Drop | `N01` (Signed Mag.) → `N02` | Booth et al. (2014) |
| `ALG-05` | Algebra | `MISCONCEPTION` | Inequality Sign-Flip Neglect | `N01` (Signed Mag.) → `N12` | Kieran (2007) |
| `CALC-01` | Calculus | `FRAGILE_RIGHT` | Point-Value vs. Neighborhood Limit Confusion | `N09` (Removable Hole) → `N14` | Tall & Vinner (1981) |
| `CALC-02` | Calculus | `MISCONCEPTION` | Chain-Rule Inner-Rate Omission | `N04` (Domain Map) → `N16` | Orton (1983) |
| `CALC-03` | Calculus | `MISCONCEPTION` | Height vs. Derivative-Sign Confusion | `N15` (Tangent Slope) → `N17` | Tall & Vinner (1981) |
| `CS-01` | CS Logic | `FRAGILE_RIGHT` | Happy-Path Recursion Base-Case Gap | `C07` (Termination) → `C08` | Sorva (2013) |
| `CS-02` | CS Logic | `MISCONCEPTION` | Reference Aliasing / Deep-Copy Illusion | `C01` (Stack vs. Heap) → `C02` | Kaczmarczyk et al. (2010) |
| `CS-03` | CS Logic | `MISCONCEPTION` | Off-by-One Half-Open Index Bound | `C03` (0-Based Index) → `C09` | Sorva (2013) |
| `CS-04` | CS Logic | `FRAGILE_RIGHT` | Lexical Block-Scope Variable Shadowing | `C04` (Block Scope) → `C06` | Sorva (2013) |

---

## 6. Verified 55-Case 4-Way Fair Ablation (29-Edge DAG Parity)

To eliminate strawman bias completely, **both LLM baselines receive the COMPLETE 28-node + 29-edge directed Prerequisite DAG (`PREREQ_EDGES`)** and all 12 schemas, and **Baseline B explicitly enforces strict anti-spoiler Socratic prompting**. FaultLine Hybrid uses **100% de-leaked generic tracers** (zero hardcoded dataset identifiers) and runs the **exact production `/api/diagnose` config** (`smartTieredRouting: true`) on live `gemini-3.1-flash-lite` (`2026-12-25T08:05:11Z`):

| System Variant | Fragile-Right Recall | 13-Class Macro-F1 | Upstream Root-Prereq Acc. | Valid-Work Specificity | Answer-Leak Rate ↓ | p50 / p95 Latency |
|---|---:|---:|---:|---:|---:|---:|
| **Baseline A:** Vanilla LLM + Full 28-Node/29-Edge DAG | 26.7% | 98.9% | 66.7% | 90.0% *(10% FPR)* | **40.0%** *(18/45)* | 1431 / 35525ms |
| **Baseline B:** Socratic LLM + Full 28-Node/29-Edge DAG *(No LeakGuard)* | 26.7% | 97.3% | 64.4% | 80.0% *(20% FPR)* | **0.0%** *(0/45)* | 1596 / 27680ms |
| **Baseline C:** Deterministic Verifier Only (`mathjs` + CS Tracer + DAG) | 100.0% | 90.4% | 88.9% | 100.0% *(0% FPR)* | **0.0%** | 5 / 31ms |
| **Ours: FaultLine Hybrid + 3-Layer LeakGuard** | **100.0%** | **100.0%** | **100.0%** | **100.0%** *(0% FPR)* | **0.0%** *(3 leaks blocked)* | **5 / 1785ms** |

- **Dataset Breakdown (`eval/misconception_bench_v1.json`):** `15` Fragile-Right (genuinely right happy-path final answers) · `25` Wrong-Step · `10` Valid `TRUE_MASTERY` Negative Controls · `5` Hard OOD / Compound cases.
- **Machine-Generated Artifacts (never hand-edited):**
  - [evidence/pedagogy-benchmark.json](evidence/pedagogy-benchmark.json)
  - [evidence/benchmark-case-audit.json](evidence/benchmark-case-audit.json)
  - [evidence/ablation-summary.md](evidence/ablation-summary.md)
  - [evidence/live-smoke-test.json](evidence/live-smoke-test.json) (`10/10` live Vercel checks incl. uncached `LIVE_HYBRID` Gemini in `1399ms`)
  - [EVAL_REPORT.md](EVAL_REPORT.md)

---

## 7. Security, Zero-Leak Firewall & Integrity Guarantees

| Guarantee | Implementation | Verified Proof |
|---|---|---|
| **0.0% Answer Leakage (incl. Reordered Polynomials)** | `src/engine/leakGuard.ts`: Layer-1 `mathjs` equivalence handles spaced & commuted forms (e.g. `` `25 + 10*a + a^2` `` vs `"a^2 + 10a + 25"`, `` `4 - x` `` vs `"-x + 4"`); Layer-2 normalized token/patch block; Layer-3 zero-leak rewrite. | 3 live Gemini draft leaks intercepted in benchmark; unit tested in `tests/engine.test.ts` |
| **Zero Client-Bundle Answer Keys** | Transfer grading keys live exclusively server-side in `src/data/transferKeys.ts` (imported only by `src/app/api/verify-transfer/route.ts`). `src/data/presets.ts` holds zero `isCorrect`/`feedback` fields. | Audited all **23** built `.next/static/chunks/*.js`: **0** leaked answer keys |
| **0% False Positives on Valid Work** | Real `mathjs.compile`, `mathjs.derivative`, multi-point probing, and generic CS guard tracing return `TRUE_MASTERY` (`ROOT: CLEAR`, `0 gaps`) on valid solutions. | `100.0%` Valid-Work Specificity across all 10 negative controls (`CASE-41..50`) |
| **Zero `eval()` / Untrusted Execution** | CS analyzer (`src/engine/csTracer.ts`) is 100% static/structural; math runs strictly inside `mathjs` expression parser. | Static code audit + 35/35 Vitest tests |
| **Content-Hash Deduplication Cache** | SHA-256 request caching in `src/engine/hybridPipeline.ts` prevents duplicate Gemini token burn during judging + graceful offline deterministic fallback. | Verified in `tests/engine.test.ts` & `/api/health` |

---

## 8. API Reference

| Endpoint | Method | Purpose | Live Example |
|---|---|---|---|
| `/api/diagnose` | `POST` | Runs the 5-layer hybrid pipeline (deterministic core → tiered Gemini escalation → 3-layer LeakGuard) and returns a sanitized `DiagnosticReport`. | `{ domain: "algebra", problemPrompt: "Expand (m + 4)^2.", studentWork: "(m+4)^2 = m^2 + 16", studentFinalAnswer: "m^2 + 16" }` |
| `/api/verify-transfer` | `POST` | Server-only grading against `src/data/transferKeys.ts` with LeakGuard check on incorrect-choice hints; upgrades verdict to `TRUE_MASTERY` on pass. | `{ reportId: "FL-2026-ALG01", misconceptionCode: "ALG-01", selectedOptionId: "t2" }` |
| `/api/evaluation` | `GET` | Serves machine-generated `evidence/pedagogy-benchmark.json` (55×4 ablation + failure modes). | [Live JSON](https://faultline-constructed-2026-delta.vercel.app/api/evaluation) |
| `/api/health` | `GET` | Live telemetry: `mathjs` status, 28-node/29-edge acyclic DAG check, configured Gemini model (`gemini-3.1-flash-lite`), benchmark artifact status, cache count. | [Live JSON](https://faultline-constructed-2026-delta.vercel.app/api/health) |

---

## 9. Repository Structure & Local Setup

```text
constructed-2026/
├── src/
│   ├── engine/               # Deterministic core (mathVerifier, csTracer, prerequisiteDag, leakGuard, hybridPipeline)
│   ├── ai/                   # Constrained Gemini 3.1 Flash-Lite JSON orchestrator + fair 29-edge baselines
│   ├── data/                 # 28-node/29-edge ontology, client-safe presets, server-only transferKeys.ts
│   ├── components/           # DiagnosticWorkbench, PrerequisiteDagStage, CounterexampleSandbox, EvaluationClient
│   └── app/                  # Next.js 15 App Router pages (/, /evaluation, /pilot) & API routes
├── eval/                     # 55-case dataset (misconception_bench_v1.json) + checkpointed benchmark runner
├── evidence/                 # Machine-generated JSON/MD benchmark proofs, live smoke tests, cover & UI screenshots
├── tests/engine.test.ts      # 35 unit & security regression tests (Vitest)
├── EVAL_REPORT.md            # Scientific evaluation report & pre-registered N=60 RCT protocol
├── SUBMISSION.md             # Devpost submission story & rubric-to-evidence map
└── LICENSE                   # MIT License
```

### Run & Verify Locally

```bash
cp .env.example .env.local   # Optional GEMINI_API_KEY; deterministic core works 100% offline too
npm install
npm run verify               # Runs tsc --noEmit + 35 Vitest tests + next build
npm run dev                  # Open http://localhost:3000

# Optional: reproduce the full live 55-case 4-way 29-edge DAG ablation benchmark
npm run eval:bench
```

---

## 10. What's Real vs. Cached / Protocol & Honest Limits

| Component | Status |
|---|---|
| Real `mathjs` Symbolic/Derivative Verifier, De-Leaked Generic CS Tracer, 28-Node/29-Edge DAG, 3-Layer LeakGuard | **100% Real** (`src/engine/`, 35 passing Vitest tests) |
| Server-Only Transfer Grading (`src/data/transferKeys.ts`) + Live `/api/diagnose` (`LIVE_HYBRID` verified 10/10 on Vercel) | **100% Real** (`0/23` client JS chunks leak keys; `evidence/live-smoke-test.json`) |
| 55-Case 4-Way Fair Ablation Benchmark (Full 28-Node/29-Edge DAG Parity) | **100% Real** (`npm run eval:bench`, live `gemini-3.1-flash-lite` run logged) |
| 6 Curated Presets | Instant verified cached traces (`VERIFIED CACHE`, 0 credits burned, live LeakGuard-audited) |
| Classroom RCT (`N = 60`, 7-Day Delayed Hake Gain & Brier Calibration Score) | **Pre-Registered Protocol** (instrumented live in `/pilot`; zero fabricated user data) |

**Honest Architectural Limits (Documented Openly):**
1. **Strict Joint Code + Verdict Accuracy (`53/55 = 96.4%`):** While FaultLine Hybrid matched exact misconception code and root prerequisite on all 55 cases (`100.0%` Macro-F1 / Root Acc), 2 purely verbal CS prose escalations (`CASE-35`, `CASE-55`) predicted `FRAGILE_RIGHT` instead of `MISCONCEPTION`.
2. **Verbal / Out-of-Ontology Coverage:** Purely verbal proofs lacking algebraic or code syntax rely on the Gemini escalation tier (`5/55` cases missed in offline deterministic-only mode), and creative proofs outside the 12 schemas/28 nodes are currently bounded by the closed ontology.
3. **Compound Single-Line Multi-Misconceptions:** Compound errors (e.g. `-(x+3)² → -x² + 9` in `CASE-51`) currently repair the primary upstream root node first before re-evaluating secondary bugs.
4. **Zero-Leak Specificity Trade-off:** Layer-3 rewriting guarantees `0.0%` leakage (blocking 3 live Gemini drafts) at an occasional trade-off in conversational hint specificity.

---

## Demo Video

- **Watch Full HD Walkthrough (`1:37`, 1920×1080 @ 30fps, −14.1 LUFS, burned-in subtitles):** **[https://youtu.be/7s7M_lwnC3w](https://youtu.be/7s7M_lwnC3w)**
  - `0:00` Hook — The +48% vs −17% Wharton *PNAS* AI Learning Paradox
  - `0:12` Fragile-Right Stress-Tester (`√(x²) = x` at `x = 4` → boundary probe `x = −4`)
  - `0:27` 28-Node Upstream Prerequisite DAG (`N07 → N05`)
  - `0:34` Interactive Visual Counterexample Break (`x = −4`)
  - `0:41` Zero-Leak Firewall & Transfer Check → `TRUE MASTERY`
  - `0:49` Custom Live `mathjs` Diagnosis (`(m + 4)²`) & 0% False-Positive Control
  - `1:06` 55-Case 4-Way 29-Edge Benchmark (`2026-12-25 08:05 UTC`)
  - `1:21` Live Brier Calibration Pilot & Honest Failure Mode (`FM-01`)
  - `1:30` FaultLine — Try the Live Lab

---

## 12. AI-Tool & Prior-Work Disclosure

- Built fresh for **ConstructEd 2026** starting December 24, 2026.
- AI coding agents (Antigravity) were used for architecture, coding, and test generation; Kokoro TTS was used for demo video narration (explicitly permitted and encouraged to disclose under official ConstructEd 2026 rules).
- Visual design system tokens adapted from a tactile editorial design system (`ui-ux-gacor`) and customized to a high-contrast white/charcoal/acid-lime palette.
- Every metric reported in this repository is machine-generated from `eval/run_bench.ts` and `evidence/live-smoke-test.json`; cached presets and the pre-registered classroom protocol are explicitly labelled throughout the app.

---

<div align="center">
  <sub>MIT Licensed · Built with Next.js 15, TypeScript, Tailwind CSS v4, mathjs, Google Gemini API & Vitest</sub>
</div>
