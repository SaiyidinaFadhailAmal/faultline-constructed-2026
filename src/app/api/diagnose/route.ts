import { NextResponse } from "next/server";
import { z } from "zod";
import { runHybridDiagnosis } from "@/engine/hybridPipeline";

const DiagnoseSchema = z.object({
  presetId: z.string().max(64).optional(),
  domain: z.enum(["algebra", "calculus", "cs_logic"]).default("algebra"),
  problemPrompt: z.string().max(1000).default(""),
  studentWork: z.string().min(1, "Reasoning steps or code cannot be empty.").max(4000),
  studentFinalAnswer: z.string().max(500).default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = DiagnoseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "INVALID_REQUEST",
          message: parsed.error.issues[0]?.message ?? "Invalid diagnostic payload.",
        },
        { status: 400 }
      );
    }

    const report = await runHybridDiagnosis(parsed.data, {
      useAi: true,
      smartTieredRouting: true,
    });
    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        error: "DIAGNOSIS_ERROR",
        message: err instanceof Error ? err.message : "Failed to run diagnostic pipeline.",
      },
      { status: 500 }
    );
  }
}
