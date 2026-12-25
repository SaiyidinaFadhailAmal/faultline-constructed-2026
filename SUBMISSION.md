# SUBMISSION — ConstructEd 2026 (`FaultLine`)

> Judge-facing language: English. Synced with final live verified 55-case 4-way 29-edge DAG benchmark (`2026-12-25T08:05:11Z`) and 10/10 live production Vercel smoke test (`evidence/live-smoke-test.json`).

| Field | Limit | Count | Text |
|---|---|---|---|
| Project name | 60 | 9/60 | FaultLine |
| Tagline | 120 | 98/120 | X-raying hidden misconceptions behind "right" answers via prerequisite graphs & zero-leak repairs. |
| Short description | 250 | 228/250 | AI made getting the right answer free—and turned correct homework into an illusion of competence. FaultLine stress-tests right and wrong work, traces upstream prerequisite gaps on a 28-node DAG, and proves flaws visually. |
| Suggested Track(s) | — | — | App / Software Development · Machine Learning or AI Workflow (with embedded Prerequisite Curriculum Graph) |
| Repository URL | — | — | https://github.com/SaiyidinaFadhailAmal/faultline-constructed-2026 |
| Live demo URL | — | — | https://faultline-constructed-2026-delta.vercel.app |
| Cover thumbnail (16:9) | 1280×720+ | Ready | `evidence/cover-thumbnail.png` (+ dark alt `evidence/cover-thumbnail-dark.png`) |
| Video URL | ≤ 2:30 (1:37 Full HD) | Ready locally | `demo-video/out/faultline-constructed-2026-demo.mp4` (+ `-nomusic.mp4`, `.srt`, `transcript.md`, `publish.md`) |
| Built with (tags) | — | — | `next.js`, `typescript`, `tailwindcss`, `mathjs`, `gemini-api`, `vitest`, `vercel` |

## 1. Inspiration & Educational Problem (30% Weight)

In the AI era, getting the "right answer" has become virtually free—and the learning damage is now empirically documented. In a landmark Wharton / *PNAS* field experiment of ~1,000 high-school math students (*"Generative AI Without Guardrails Can Harm Learning"*, Bastani et al.), students using an unfettered AI tutor scored **+48% higher** on practice assignments yet performed **17% worse** on unassisted closed-book exams once AI was removed. Crucially, even a safeguarded hint tutor ("GPT Tutor") only erased the −17% drop without outperforming traditional controls.

Why? Because traditional grading and standard AI tutors share a structural blind spot: they only intervene when a student submits a **wrong** answer. When a learner produces a numerically right answer through fragile shortcuts, lucky cancellations, or AI copy-pasting—such as $\sqrt{x^2} = x$ at $x = 4$, cancelling $(x-2)$ at $x = 5$, or writing recursive `if (n === 1)` tested only on `n = 3`—existing tools award `100% Correct` and cement an **Illusion of Competence** (Tall & Vinner, 1981; Booth et al., 2014; Sorva, 2013).

**FaultLine** was built literally to go *"beyond the right answer"*: stress-testing even correct answers to surface hidden **Fragile-Right** reasoning before it silently causes collapse in Calculus and CS1.

## 2. What It Does (25% Creativity & 25% Prototype)

1. **3-State Symbolic & Code Verifier (`TRUE MASTERY` / `FRAGILE RIGHT` / `MISCONCEPTION`):** Uses real `mathjs` expression parsing, symbolic differentiation (`mathjs.derivative`), and a safe zero-eval generic CS static guard tracer. Sound student work is verified as **`TRUE MASTERY`** (`ROOT: CLEAR`, `0 gaps`, 0% false positives across 10 negative controls); right answers hiding boundary bugs trigger an **Adversarial Boundary Perturbation Probe**.
2. **28-Node / 29-Edge Upstream Prerequisite DAG:** Maps 12 literature-grounded cognitive misconceptions (Booth et al., Tall & Vinner, Orton, Kieran, Sorva, Kaczmarczyk) 1–2 hops upstream via BFS to pinpoint the *broken foundation node*, interactive on both desktop and mobile (`<640px` toggleable swipeable SVG graph).
3. **Interactive Visual & Dynamic Counterexample Lab:** Instead of text walls, learners drag a live counterexample slider (plotting curve divergence, **dynamically graphing arbitrary custom `mathjs` expressions**, geometric area models, or CS call-stack/heap steppers) to falsify their own mental model empirically.
4. **Deterministic 3-Layer Answer-Leak Firewall (`0.0%` Leak Rate) + Server-Only Transfer Grading:** Every Socratic hint passes through a dynamic per-problem symbolic/token post-filter (`src/engine/leakGuard.ts` — including Layer-1 `mathjs` equivalence on spaced/reordered polynomials like `25 + 10*a + a^2`), verified live on the **Diagnostic Audit Receipt**. Transfer answer keys live exclusively server-side in `src/data/transferKeys.ts` (audited **0 keys across all 23 built client JS chunks**).

## 3. How We Built It

Single-Vercel Next.js 15 App Router + TypeScript application pairing a **Deterministic Cognitive Engine** (`mathjs` symbolic/derivative verifier, safe zero-eval generic CS static guard tracer, 28-node/29-edge prerequisite DAG, 3-layer dynamic answer-leak firewall) with a **Smart Tiered Structured AI Orchestrator** (`gemini-3.1-flash-lite` via `@google/genai` with JSON schema validation, content-hash deduplication cache, and automatic deterministic offline fallback).

## 4. Evaluation, Benchmarks & Planning (20% Weight)

We engineered a **fair, non-strawman 55-case 4-way benchmark** (`eval/misconception_bench_v1.json`: **15 Fragile-Right** with genuinely right final answers + **25 Wrong-Step** + **10 Valid `TRUE MASTERY` Negative Controls** + **5 Hard OOD/Compound cases**). **Both LLM baselines receive the COMPLETE 28-node + 29-edge directed Prerequisite DAG (`PREREQ_EDGES`)**, and **Baseline B explicitly enforces strict Socratic anti-spoiler prompting without LeakGuard**. FaultLine Hybrid uses 100% de-leaked generic tracers and runs the **exact production `/api/diagnose` config** (`npm run eval:bench` on live `gemini-3.1-flash-lite`, saved verbatim to `evidence/pedagogy-benchmark.json`):

| Variant | Fragile Recall | 13-Class Macro-F1 | Root-Prereq Acc. | Valid Specificity | Answer-Leak ↓ | p50 / p95 ms |
|---|---:|---:|---:|---:|---:|---:|
| Baseline A: Vanilla LLM + Full 28-Node/29-Edge DAG | 26.7% | 98.9% | 66.7% | 90.0% *(10% FPR)* | **40.0%** (18/45) | 1431 / 35525ms |
| Baseline B: Socratic LLM + Full 28-Node/29-Edge DAG *(No LeakGuard)* | 26.7% | 97.3% | 64.4% | 80.0% *(20% FPR)* | **0.0%** (0/45) | 1596 / 27680ms |
| Baseline C: Deterministic Verifier Only | 100.0% | 90.4% | 88.9% | 100.0% *(0% FPR)* | **0.0%** | 5 / 31ms |
| **Ours: FaultLine Hybrid + 3-Layer LeakGuard** | **100.0%** | **100.0%** | **100.0%** | **100.0%** *(0% FPR)* | **0.0%** (3 leaks blocked) | **5 / 1785ms** |

**Key takeaway:** Even when handed the complete 28-node + 29-edge directed DAG and strict anti-spoiler Socratic prompting, BOTH LLM baselines miss **73.3%** of Fragile-Right answers (`26.7%` recall), mislocalize >1/3 of root prerequisites (`64.4%–66.7%`), and suffer **10%–20% false positives on valid student work** (`80.0%–90.0%` specificity). Vanilla leaks **40.0% (18/45)** of answers; FaultLine Hybrid achieves **100.0% Valid Specificity (0% FPR)**, **100.0% Fragile-Right Recall**, **100.0% Macro-F1 & Root-Prereq Acc** (`53/55 = 96.4%` strict joint Code+Verdict due to 2 documented prose severity ambiguities), and **0.0% final leakage** (actively intercepting 3 live Gemini draft leaks) at **`5ms` p50 / `1785ms` p95**.

We openly document 3 architectural failure modes (verbal OOD coverage, 2 prose severity ambiguities + compound single-line multi-misconceptions, and zero-leak specificity trade-off) and provide a pre-registered `N = 60` Classroom RCT protocol measuring **7-day delayed Hake Normalized Gain $g$** and **Brier Illusion-of-Competence Calibration Score**, instrumented interactively today in `/pilot`.

## 5. Criterion → Evidence → Verify By

| Criterion (Weight) | Evidence | Verify By |
|---|---|---|
| Educational Problem (30%) | Bastani et al. (*PNAS*) in `/` hero + literature taxonomy + live `FRAGILE RIGHT` flagship loop | Open https://faultline-constructed-2026-delta.vercel.app → click `[FRAGILE RIGHT] √(x²) = x` |
| Creativity & Originality (25%) | Boundary Perturbation Probe + 28-Node/29-Edge DAG + Dynamic `mathjs` Counterexample + 3-Layer LeakGuard | Interactive Stage + `Paste Your Own Work` (`Expand (a+5)²` & `Load Valid Work`) |
| Solution / Prototype (25%) | Live Vercel URL (`10/10` smoke checks incl. uncached `LIVE_HYBRID`) + server-only `transferKeys.ts` (0/23 client chunks) + 35 Vitest tests | Live link (desktop + 390px) + `npm run verify` |
| Evaluation & Planning (20%) | `evidence/pedagogy-benchmark.json` (55×4, full 29-edge parity) + `/evaluation` + `/pilot` Brier/Hake instrument + `EVAL_REPORT.md` | Open `/evaluation` & `/pilot`, or run `npm run eval:bench` |

## 6. AI-Tool & Prior-Work Disclosure

- Built fresh for ConstructEd 2026 starting 2026-12-24.
- AI coding assistants & agents (Antigravity) were used for architecture, coding, and test generation; Kokoro TTS was used for demo video voice-over (explicitly permitted and encouraged to disclose under ConstructEd 2026 rules).
- Visual design system tokens adapted from our tactile design system (`ui-ux-gacor`) and customized to a high-contrast white/charcoal/acid-lime editorial palette.
- Every benchmark number reported is machine-generated from `eval/run_bench.ts` (`evidence/pedagogy-benchmark.json`); cached presets and the pre-registered classroom protocol are explicitly labelled in the UI.
