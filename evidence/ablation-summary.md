# FaultLine — Machine-Generated 55-Case 4-Way Ablation Evidence

- **Generated at:** 2026-12-25T08:05:11.241Z
- **Live Model:** `gemini-3.1-flash-lite`
- **Dataset:** `eval/misconception_bench_v1.json` (55 cases: 15 Fragile-Right · 25 Wrong-Step · 10 Valid `TRUE_MASTERY` Controls · 5 Hard OOD/Compound)
- **Production Parity:** Exact `/api/diagnose` config (`smartTieredRouting: true`; 6/55 escalated to Gemini, 3 live draft leaks blocked by LeakGuard)

| Variant | Fragile Recall | Macro-F1 | Root-Prereq Acc. | Valid Specificity | Answer-Leak ↓ | p50 / p95 ms |
|---|---:|---:|---:|---:|---:|---:|
| Baseline A — Vanilla LLM + Full 28-Node/29-Edge DAG (gemini-3.1-flash-lite) | 26.7% | 98.9% | 66.7% | 90.0% | 40.0% | 1431 / 35525ms |
| Baseline B — Socratic LLM + Full 28-Node/29-Edge DAG (No LeakGuard) | 26.7% | 97.3% | 64.4% | 80.0% | 0.0% | 1596 / 27680ms |
| Baseline C — Deterministic Verifier Only | 100.0% | 90.4% | 88.9% | 100.0% | 0.0% | 5 / 31ms |
| Ours — FaultLine Hybrid + 3-Layer LeakGuard (gemini-3.1-flash-lite) | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 5 / 1785ms |
