import { existsSync } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getGeminiModel, isGeminiConfigured } from "@/ai/geminiOrchestrator";
import { getCacheStats } from "@/engine/hybridPipeline";
import { safeEvalMath } from "@/engine/mathVerifier";
import { validateOntologyIntegrity } from "@/engine/prerequisiteDag";

export async function GET() {
  const dag = validateOntologyIntegrity();
  const mathOk = safeEvalMath("sqrt((-4)^2)", 0) === 4;
  const geminiConfigured = isGeminiConfigured();
  const benchmarkPresent = existsSync(
    path.join(process.cwd(), "evidence", "pedagogy-benchmark.json")
  );

  return NextResponse.json({
    status: dag.valid && mathOk ? "ok" : "degraded",
    deterministicEngine: {
      mathjs: mathOk ? "ok" : "error",
      dagNodes: dag.totalNodes,
      dagEdges: dag.totalEdges,
      dagAcyclic: dag.isAcyclic,
      invalidSchemas: dag.invalidSchemas,
    },
    aiOrchestrator: {
      provider: "google-genai",
      model: getGeminiModel(),
      configured: geminiConfigured,
      fallbackMode: "deterministic-core",
    },
    evidence: {
      benchmarkArtifactReady: benchmarkPresent,
      path: "evidence/pedagogy-benchmark.json",
    },
    cache: getCacheStats(),
    timestamp: new Date().toISOString(),
  });
}
