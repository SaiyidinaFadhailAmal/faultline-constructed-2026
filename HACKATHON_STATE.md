# HACKATHON_STATE — ConstructEd 2026

> Memory file for the hackathon-win skill (EdTech-Sniper Hybrid v2 lane). Every agent reads this first and updates it at the end of every phase and at every gate.

| Field | Value |
|---|---|
| Event | ConstructEd 2026 — https://constructed-2026.devpost.com/ |
| Platform | Devpost (hosted by LeapOn / construct-ed.org) |
| Workspace | E:\HACKTON\constructed-2026 |
| Portfolio member | no |
| Type | app (EdTech-Sniper Hybrid v2 — App + AI Workflow + Eval Lab) |
| Lane | sniper (6-doc EdTech-Sniper Hybrid) |
| Deadline | 2026-12-29 05:45 UTC = Tue 29 Dec 12:45 WIB (28 Dec 21:45 PST) |
| Feature freeze | Sun 27 Dec 23:00 WIB |
| Submit by (D-6h) | Tue 29 Dec 06:45 WIB |
| Host capabilities | web y · files y · shell y · browser y · subagents y — last agent: Antigravity |
| Chosen idea | FaultLine v2 — Beyond-the-Right-Answer Diagnostic Lab (Fragile-Right Stress-Tester + 28-Node Prerequisite DAG + Visual Counterexample Lab + Deterministic Answer-Leak Firewall) |
| Current score | **8.01 / 10.0** (Fresh 4-Lens Iter-1, up from 7.13 → ~19% any prize [15–26%], ~7% 1st) · Iter-2 engineering fixes deployed & verified (34/34 tests, 0/23 client bundle key leaks); awaiting final 15 benchmark calls (15:00 WIB reset) + Iter-2 fresh re-score |
| Live URL / Sub budget | **https://faultline-constructed-2026-delta.vercel.app** (public incognito, 0 login wall, Vercel Hobby `wwww-ac25/faultline-constructed-2026`) |

## Phase status

Legend: ⬜ todo · ⏳ in progress · 🛑 waiting on user · ✅ done · ⏭ skipped

| Phase | Status | Output | Updated (WIB) |
|---|---|---|---|
| P0 Workspace | ✅ | `HACKATHON_STATE.md`, `AGENTS.md`, `CLAUDE.md`, git init | 2026-12-24 15:50 |
| P1 Rules | ✅ | `COMPETITION_DETAIL.md` | 2026-12-24 15:50 |
| P2 Research | ✅ | `BRIEF.md` §1 (3 judge dossiers, field 35–65, LeapOn mission) | 2026-12-24 15:50 |
| P3 Ideas — G1 | ✅ | `BRIEF.md` §2 (V1 → Adversarial Critique → V2 `FaultLine` approved) | 2026-12-24 15:50 |
| P4 PRD / Plan — G2 | ✅ | `BRIEF.md` §3–4, `SUBMISSION.md`, `README.md`, `EVAL_REPORT.md`, `SCORECARD.md` | 2026-12-24 15:50 |
| P5 Frontend — G3 | ✅ | Next.js 15 + White/Charcoal/Lime UI (`/`, `/evaluation`, `/pilot`), mobile `<640px` swipeable SVG DAG, Bastani *PNAS* hero anchor | 2026-12-25 14:25 |
| P6 Backend | ✅ | Real `mathjs` compile/derivative verifier, de-leaked CS static tracer, 28-node DAG, fixed Layer-1 `LeakGuard`, server-only `transferKeys.ts`, `gemini-3.1-flash-lite` | 2026-12-25 14:25 |
| P7 Integration & P7.5 Eval Lab | ✅ | Live 55-case 4-way benchmark (`evidence/pedagogy-benchmark.json`); Iter-2 29-edge DAG rerun checkpointed at 93% (`40/55` Vanilla left = 15 calls after 15:00 WIB reset) | 2026-12-25 14:25 |
| P8 Testing | ✅ | `npm run verify` green (`tsc` 0 err · **34/34 Vitest tests** · `next build` 10 routes · **0/23 client JS chunks leak keys**) | 2026-12-25 14:26 |
| P9 Production Deploy | ✅ | Live on **https://faultline-constructed-2026-delta.vercel.app** (`evidence/live-smoke-test.json` verified public incognito) | 2026-12-25 14:29 |
| P10 Score & Polish — G5 | 🛑 | Fresh Iter-1 `7.13 → 8.01`; Iter-2 fixes deployed; waiting on user at 🛑 **G5** (`lanjut bench 15:00` · `submission` · `revisi: ...`) | 2026-12-25 14:30 |
| P11 Submission — G6 | ⬜ | Public MIT GitHub repo push, 1280×720 `evidence/cover-thumbnail.png`, 2:15 demo video (`demo-video` skill), final Devpost submit | |

## Now

- Current phase: **P10 Score & Polish (🛑 G5)**
- Waiting on user: 🛑 **G5** — review `8.01` Iter-1 score + deployed Iter-2 hardening and choose next move (`submission` to start P11 video/thumbnail/GitHub repo now · `lanjut bench` after 15:00 WIB to finish last 15 Vanilla 29-edge calls + Iter-2 re-score · `revisi: ...`)
- Next action: Per user choice, either (a) start P11 deliverables (1280×720 cover thumbnail, 2:15 `demo-video` render, git commit & public GitHub repo upon OK) AND resume the final 15 benchmark calls (~45s) once Gemini daily quota resets at 15:00 WIB, or (b) apply targeted revision.

## Authorizations (record the user's words and scope)

- Blueprint / G1+G2 Lock: Approved `constructed_2026_master_blueprint.md` — 2026-12-24 15:47 WIB
- Deploy: `"deploy ok vercel, genjot"` — 2026-12-25 13:11 WIB — Vercel production deploy & genjot redeploys for `wwww-ac25/faultline-constructed-2026`
- Public repo / git commit & push: **none yet** (ask user before committing/pushing)
- Form submission: **none yet**

## Decisions

| Date | Decision | By |
|---|---|---|
| 2026-12-24 | Adopt `EdTech-Sniper Hybrid v2` + `FaultLine v2` locked core | User (approved blueprint) |
| 2026-12-25 | Switch model to `gemini-3.1-flash-lite` (`@google/genai`), 55-case 4-way non-strawman ablation, server-only `transferKeys.ts` | Agent + User API key |

## Revision log

| # | Date | Request (user's words) | Change made | Files |
|---|---|---|---|---|
| 1 | 2026-12-24 16:05 | "gunakan color pallate UI nya seperti ini" | Switched palette to Pure White + Jet Charcoal + Acid Lime `#e4f85b` | `globals.css`, `DiagnosticWorkbench.tsx`, etc. |
| 2 | 2026-12-24 17:12 | "beresin semua 6 temuan di atas sekarang" | Fixed `ALG-05`/`CALC-03` math, `CS-04` L3 & TDZ, 390px hero wrap, domain fallback | `counterexampleMath.ts`, `presets.ts`, `DiagnosticWorkbench.tsx` |
| 3 | 2026-12-25 13:11 | "deploy ok vercel, genjot" (Iter-1) | Real `mathjs` compile/deriv, `TRUE_MASTERY` 0% FPR, dynamic `custom_math` plot, mobile SVG DAG, Brier/Hake `/pilot`, 55×4 Socratic ablation, Bastani *PNAS*, live Vercel deploy | `mathVerifier.ts`, `csTracer.ts`, `hybridPipeline.ts`, `geminiOrchestrator.ts`, `run_bench.ts`, `pilot/page.tsx`, `EvaluationClient.tsx`, `PrerequisiteDagStage.tsx` |
| 4 | 2026-12-25 14:25 | Iter-2 Adversarial Hardening | Fixed Layer-1 `LeakGuard` space bypass, split server-only `transferKeys.ts` (0/23 client chunks), clean `TRUE_MASTERY` UI, surfaced *PNAS* stat in hero, de-leaked tracers, added 29 `PREREQ_EDGES` to LLM baselines, 34/34 tests, redeployed live | `leakGuard.ts`, `transferKeys.ts`, `presets.ts`, `verify-transfer/route.ts`, `csTracer.ts`, `mathVerifier.ts`, `hybridPipeline.ts`, `DiagnosticWorkbench.tsx`, `geminiOrchestrator.ts`, `run_bench.ts`, `engine.test.ts` |

## Score history

| Date | Weighted score | Win potential | Reviewer | Main change since last |
|---|---|---|---|---|
| 2026-12-24 | 8.85 (7.85 adj) | ~17% any / ~6% 1st | self (`-1.0` haircut) | Pre-code blueprint |
| 2026-12-25 | 7.13 / 10.0 | ~10% any / ~3% 1st | Fresh 4-Lens Panel | Baseline 40×3 build + first Vercel deploy |
| 2026-12-25 | **8.01 / 10.0** | **~19% any (15–26%) / ~7% 1st** | Fresh 4-Lens Panel | Genjot Iter-1: real `mathjs`, `TRUE_MASTERY`, 55×4 Socratic bench, Brier/Hake `/pilot`, Bastani *PNAS* |

## Blockers and open questions

- Gemini `gemini-3.1-flash-lite` free tier hit 500 RPD right at case 40/55 of Iter-2 Vanilla rerun; checkpoint saved in `evidence/.bench-checkpoint.json` — only **15 calls (~45s)** remain after daily reset at `15:00 WIB` (in ~30 min).
- Need user OK before P11 `git commit` + public GitHub repo creation/push and before Devpost submission.
- Confirm student eligibility (13+, students only) prior to Devpost submission.
