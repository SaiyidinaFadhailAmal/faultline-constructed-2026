import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { PREVIEW_BENCHMARK_P5 } from "@/data/presets";
import type { BenchmarkReport } from "@/lib/types";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "evidence", "pedagogy-benchmark.json");
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as BenchmarkReport;
      return NextResponse.json(parsed, { status: 200 });
    }
  } catch {
    // Fall through cleanly to preview fixture if file unreadable
  }
  return NextResponse.json(PREVIEW_BENCHMARK_P5, { status: 200 });
}
