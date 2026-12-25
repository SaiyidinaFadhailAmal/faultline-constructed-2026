import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { EvaluationClient } from "@/components/EvaluationClient";
import { PREVIEW_BENCHMARK_P5 } from "@/data/presets";
import type { BenchmarkReport } from "@/lib/types";

function loadVerifiedBenchmark(): BenchmarkReport {
  try {
    const filePath = path.join(process.cwd(), "evidence", "pedagogy-benchmark.json");
    if (existsSync(filePath)) {
      return JSON.parse(readFileSync(filePath, "utf8")) as BenchmarkReport;
    }
  } catch {
    // fallback safely
  }
  return PREVIEW_BENCHMARK_P5;
}

export default function EvaluationPage() {
  const report = loadVerifiedBenchmark();
  return <EvaluationClient report={report} />;
}
