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
| Current score | **8.71 / 10.0** (Final Fresh 4-Lens Panel #3, up from 7.13 → 8.01 → **8.71** · Win Potential: **~27% any prize [21–37%] / ~10% 1st [8–14%]**) |
| Live URL / Sub budget | **https://faultline-constructed-2026-delta.vercel.app** · GitHub: **https://github.com/SaiyidinaFadhailAmal/faultline-constructed-2026** · YouTube: **https://youtu.be/7s7M_lwnC3w** |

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
| P6 Backend | ✅ | Real `mathjs` compile/derivative verifier, de-leaked generic CS tracer, 28-node/29-edge DAG, fixed Layer-1 `LeakGuard`, server-only `transferKeys.ts`, `gemini-3.1-flash-lite` | 2026-12-25 14:25 |
| P7 Integration & P7.5 Eval Lab | ✅ | Final 55-case 4-way benchmark with **full 28-node + 29-edge DAG parity** (`2026-12-25T08:05:11Z`: FaultLine 100% Fragile/Macro-F1/Root/Valid/0.0% Leak vs Socratic 26.7%/64.4%/80% Valid) | 2026-12-25 15:05 |
| P8 Testing | ✅ | `npm run verify` green (`tsc` 0 err · **35/35 Vitest tests** · `next build` 10 routes · **0/23 client JS chunks leak keys**) | 2026-12-25 16:28 |
| P9 Production Deploy | ✅ | Live on **https://faultline-constructed-2026-delta.vercel.app** (`10/10` smoke checks incl. uncached `LIVE_HYBRID` 1399ms; redeployed with custom-plot & probe fixes) | 2026-12-25 16:36 |
| P10 Score & Polish — G5 | ✅ | 3 fresh-context panels: `7.13 → 8.01 → 8.71 / 10.0` (Zero P0/P1 blockers) | 2026-12-25 15:35 |
| P11 Submission — G6 | 🛑 | MIT `LICENSE`, clean git commits on `main` (`0` secrets), unclipped 1280×720 cover thumbnails (`evidence/cover-thumbnail.png` + `-dark.png`), re-recorded & QA-verified Full HD 1:37 MP4 (synced `08:05 UTC` benchmark, live `Trigger Break (3)`, live `/pilot` + `FM-01`, exact DOM rings) + `-nomusic.mp4` + `.srt` + `transcript.md` + `publish.md`. Waiting on user for GitHub remote push, YouTube upload & Devpost final submit! | 2026-12-25 17:06 |

## Now

- Current phase: **P11 Submission (🛑 G6 — Final Confirm & Publish)**
- Waiting on user: 🛑 **G6** — (1) review/upload `demo-video/out/faultline-constructed-2026-demo.mp4` (+ `.srt` + thumbnail) to YouTube Public, (2) create empty public GitHub repo & paste remote URL (or run the 2-line push command), (3) submit Devpost form using `SUBMISSION.md` before **Tue Dec 29 12:45 WIB** (target D-6h: **Tue Dec 29 06:45 WIB**).
- Next action: If user replies with their new GitHub repo URL + YouTube URL, immediately patch `README.md` / `SUBMISSION.md` / `publish.md`, commit & push `main`, and mark P11 ✅!

## Authorizations (record the user's words and scope)

- Blueprint / G1+G2 Lock: Approved `constructed_2026_master_blueprint.md` — 2026-12-24 15:47 WIB
- Deploy: `"deploy ok vercel, genjot"` — 2026-12-25 13:11 WIB — Vercel production deploy & genjot redeploys
- Git commit / public repo push: `"submission (+ tambahkan git ok jika boleh commit & push public repo)"` — 2026-12-25 14:33 WIB — local commits completed; waiting on empty GitHub repo URL (no `gh` CLI installed) to push
- Form submission: `"LALU SUBMIT KE DEVPOST"` — 2026-12-25 17:20 WIB — user authorized filling & submitting Devpost entry

## Decisions

| Date | Decision | By |
|---|---|---|
| 2026-12-24 | Adopt `EdTech-Sniper Hybrid v2` + `FaultLine v2` locked core | User (approved blueprint) |
| 2026-12-25 | Switch model to `gemini-3.1-flash-lite`, 55×4 fair 29-edge DAG ablation, server-only `transferKeys.ts`, Full HD 1080p30 `demo-video` film | Agent + User |

## Score history

| Date | Weighted score | Win potential | Reviewer | Main change since last |
|---|---|---|---|---|
| 2026-12-24 | 8.85 (7.85 adj) | ~17% any / ~6% 1st | self (`-1.0` haircut) | Pre-code blueprint |
| 2026-12-25 | 7.13 / 10.0 | ~10% any / ~3% 1st | Fresh 4-Lens Panel #1 | Baseline 40×3 build + first Vercel deploy |
| 2026-12-25 | 8.01 / 10.0 | ~19% any (15–26%) / ~7% 1st | Fresh 4-Lens Panel #2 | Genjot Iter-1: real `mathjs`, `TRUE_MASTERY`, 55×4 Socratic bench, Brier/Hake `/pilot`, Bastani *PNAS* |
| 2026-12-25 | **8.71 / 10.0** | **~27% any (21–37%) / ~10% 1st (8–14%)** | **Fresh 4-Lens Panel #3** | Genjot Iter-2 + P11: `0/23` bundle keys, fixed Layer-1 `LeakGuard`, clean mastery UI, de-leaked tracers, 29-edge DAG parity, `10/10` live smoke, MIT commit, 1280×720 thumbnails, 1:36 Full HD MP4/SRT |

## Blockers and open questions

- `gh` CLI not installed on this machine → user creates empty public GitHub repo (e.g., `faultline-constructed-2026`) and runs the 2-line push command (or pastes URL for agent to push).
- Upload rendered MP4 + SRT to YouTube Public and verify playback in Incognito before swapping into `README.md` & Devpost.
- Confirm student eligibility (13+, students only) when filling Devpost form. Keep Vercel deploy alive through at least **Jan 5, 2027**.
