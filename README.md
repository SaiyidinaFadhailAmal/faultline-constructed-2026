# FaultLine

**X-raying hidden misconceptions behind "right" answers via upstream prerequisite graphs, live `mathjs` counterexamples, and a deterministic 0.0% answer-leak firewall.**

[![Live Demo](https://img.shields.io/badge/Live%20App-Vercel%20Production-0d0e0d?style=for-the-badge&logo=vercel&logoColor=e4f85b)](https://faultline-constructed-2026-delta.vercel.app)
[![Eval Lab](https://img.shields.io/badge/55--Case%204--Way%20Eval-100%25%20Fragile%20%7C%200%25%20Leak-e4f85b?style=for-the-badge&labelColor=0d0e0d)](https://faultline-constructed-2026-delta.vercel.app/evaluation)
[![Tests](https://img.shields.io/badge/Vitest-34%2F34%20Passing-157a43?style=for-the-badge)](tests/engine.test.ts)
[![License](https://img.shields.io/badge/License-MIT-0d0e0d?style=for-the-badge)](LICENSE)

> Built for **ConstructEd 2026: Build beyond the right answer** · **Live URL:** https://faultline-constructed-2026-delta.vercel.app · **Demo Video (1:36 Full HD):** `demo-video/out/faultline-constructed-2026-demo.mp4` *(YouTube link added once uploaded)*

![FaultLine — Beyond the Right Answer](evidence/cover-thumbnail.png)

## Why FaultLine Exists (Grounded in *PNAS* Research)

In a landmark Wharton / *PNAS* randomized study of ~1,000 high-school math students (*"Generative AI Without Guardrails Can Harm Learning"*, Bastani et al.), unfettered AI tutors boosted homework scores by **+48%** yet **dropped unassisted closed-book exam scores by −17%**. Even a prompt-guarded hint tutor erased the loss without beating traditional controls — proving that withholding answers isn't enough. Learners must be forced to **stress-test fragile "right" answers**, localize the **upstream prerequisite break**, and **falsify faulty mental models empirically**.

## Verified 55-Case 4-Way Fair Ablation (`npm run eval:bench` · Live `gemini-3.1-flash-lite`)

To eliminate strawman bias, **both LLM baselines receive the COMPLETE 28-node + 29-edge directed Prerequisite DAG (`PREREQ_EDGES`)**, and **Baseline B explicitly enforces strict Socratic anti-spoiler prompting**. FaultLine Hybrid uses **100% de-leaked generic tracers** and the **exact production `/api/diagnose` config** (`smartTieredRouting: true`):

| Variant | Fragile Recall | 13-Class Macro-F1 | Root-Prereq Acc. | Valid Specificity | Answer-Leak ↓ | p50 / p95 ms |
|---|---:|---:|---:|---:|---:|---:|
| **Baseline A:** Vanilla LLM + Full 28-Node/29-Edge DAG | 26.7% | 98.9% | 66.7% | 90.0% *(10% FPR)* | **40.0%** *(18/45)* | 1431 / 35525ms |
| **Baseline B:** Socratic LLM + Full 28-Node/29-Edge DAG *(No LeakGuard)* | 26.7% | 97.3% | 64.4% | 80.0% *(20% FPR)* | **0.0%** *(0/45)* | 1596 / 27680ms |
| **Baseline C:** Deterministic Verifier Only | 100.0% | 90.4% | 88.9% | 100.0% *(0% FPR)* | **0.0%** | 5 / 31ms |
| **Ours:** FaultLine Hybrid + 3-Layer LeakGuard | **100.0%** | **100.0%** | **100.0%** | **100.0%** *(0% FPR)* | **0.0%** *(3 leaks blocked)* | **5 / 1785ms** |

*Machine-generated evidence (never hand-edited):* [evidence/pedagogy-benchmark.json](evidence/pedagogy-benchmark.json) · [evidence/ablation-summary.md](evidence/ablation-summary.md) · [evidence/benchmark-case-audit.json](evidence/benchmark-case-audit.json) · [evidence/live-smoke-test.json](evidence/live-smoke-test.json) · [EVAL_REPORT.md](EVAL_REPORT.md)

## Verify in 2 minutes

1. Open https://faultline-constructed-2026-delta.vercel.app (zero login, zero signup wall).
2. On the default **`FRAGILE RIGHT`** preset (`√(x²) = x` at `x = 4`), answer the **Adversarial Boundary Perturbation Probe** (`x = −4`).
3. Switch to **`2 · Prereq DAG`** to inspect the 28-node directed graph (with mobile pan/swipe toggle on `<640px`) tracing `N07` upstream to root foundation `N05` (`Principal √`).
4. Switch to **`3 · Counterexample`** and click **`Trigger Break (-4)`** to see the visual contradiction (`−4` vs `+4`).
5. Complete the **Isomorphic Transfer Check** (`POST /api/verify-transfer` — answer keys isolated exclusively server-side in `src/data/transferKeys.ts`; audited **0 keys across all 23 client JS chunks**) to flip the Audit Receipt stamp live to **`TRUE MASTERY`**.
6. Click **`Paste Your Own Work`** — try **`Load Valid Work (TRUE MASTERY)`** to verify **0% false positives** (`ROOT: CLEAR`, `0 gaps`), or type a custom problem like `Expand (a + 5)²` (`a² + 25`) or bare `-(x - 4)` to trigger **live `mathjs` custom expression plotting** and Layer-1 symbolic LeakGuard protection.
7. Visit `/evaluation` for the 55-case 4-way 29-edge DAG ablation & honest failure modes, `/pilot` for the Brier Illusion-of-Competence & Hake Gain calibration instrument (with embedded live Counterexample Sandbox), and `/api/health` for live telemetry.
8. Locally: `npm install && npm run verify` (runs `tsc --noEmit` + **34 Vitest tests** + `next build`).

## How it works

```text
Student Work ─► Layer 1: Deterministic Core (real mathjs.compile / mathjs.derivative + safe zero-eval generic CS tracer)
                         → returns TRUE_MASTERY immediately on sound work (0% FPR across 10 negative controls!)
             ─► Layer 2: Mode Router (Wrong-Step Divergence vs. Fragile-Right Boundary Perturbation Probe)
             ─► Layer 3: 28-Node / 29-Edge Prerequisite DAG (BFS 1–2 hop upstream root-cause localization)
             ─► Layer 4: Smart Tiered Gemini Orchestrator (gemini-3.1-flash-lite on unmatched/prose + offline fallback)
             ─► Layer 5: 3-Layer Dynamic Answer-Leak Firewall (Layer-1 mathjs symbolic equiv incl. spaced/reordered polynomials
                         + Layer-2 normalized token/patch filter + Layer-3 zero-leak rewrite)
```

## What's real vs cached / protocol

| Component | Status |
|---|---|
| Real `mathjs` Symbolic/Derivative Verifier, De-Leaked Generic CS Tracer, 28-Node DAG, 3-Layer LeakGuard | **100% Real** (`src/engine/`, 34 passing Vitest tests) |
| Server-Only Transfer Grading (`src/data/transferKeys.ts`) + Live `/api/diagnose` (`LIVE_HYBRID` verified 10/10 on Vercel) | **100% Real** (`0/23` client JS chunks contain answer keys; `evidence/live-smoke-test.json`) |
| 55-Case 4-Way Fair Ablation Benchmark (Full 28-Node/29-Edge DAG Parity) | **100% Real** (`npm run eval:bench`, live `gemini-3.1-flash-lite` run logged) |
| 6 Curated Presets | Instant verified cached traces (`VERIFIED CACHE`, 0 credits burned, live LeakGuard-audited) |
| Classroom RCT (`N = 60`, Hake Gain & Brier Score) | **Pre-Registered Protocol** (instrumented live in `/pilot`; zero fabricated user data) |

## Honest limits

- `100.0%` Macro-F1 and Root-Prereq Accuracy measure code + upstream localization across our 12 schemas (`55/55` codes); **strict joint Code + Verdict accuracy is `53/55` (`96.4%`)** because 2 purely verbal CS prose cases (`CASE-35`, `CASE-55`) mapped the right code/root yet predicted `FRAGILE_RIGHT` instead of `MISCONCEPTION`.
- Purely verbal proofs without algebraic/code tokens rely on the Gemini escalation tier (`5/55` cases missed in offline deterministic-only mode).
- Compound single-line multi-misconceptions (e.g., `CASE-51`) currently repair the primary root node first before re-evaluating secondary errors.
- Layer-3 zero-leak rewriting enforces `0.0%` leakage (blocking 3 live AI drafts) at an occasional trade-off in hint conversational specificity.

## Run locally

```bash
cp .env.example .env.local   # optional GEMINI_API_KEY; deterministic core runs offline too
npm install
npm run verify               # tsc --noEmit + 34 Vitest tests + next build
npm run dev
# Optional: reproduce the full live 55-case 4-way 29-edge DAG ablation benchmark
npm run eval:bench
```

## AI-tool & prior-work disclosure

Built fresh for ConstructEd 2026 starting December 24, 2026. AI coding agents (Antigravity) were used for architecture, coding, and test authoring, and Kokoro TTS was used for demo video narration (explicitly permitted and encouraged to disclose under official ConstructEd 2026 rules).
