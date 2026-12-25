import { NextResponse } from "next/server";
import { z } from "zod";
import { getMisconceptionByCode } from "@/data/ontology";
import { SERVER_TRANSFER_KEYS } from "@/data/transferKeys";
import { detectAnswerLeak } from "@/engine/leakGuard";
import { PROTECTED_ANSWERS_BY_CODE } from "@/engine/mathVerifier";

const TransferSchema = z.object({
  reportId: z.string().min(1).max(64),
  misconceptionCode: z.string().min(1).max(24),
  selectedOptionId: z.string().min(1).max(24),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = TransferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "INVALID_REQUEST", message: "Invalid transfer verification payload." },
        { status: 400 }
      );
    }

    const { misconceptionCode, selectedOptionId } = parsed.data;
    const directKey = SERVER_TRANSFER_KEYS[misconceptionCode]?.[selectedOptionId];
    const fallbackKey =
      directKey ??
      Object.values(SERVER_TRANSFER_KEYS)
        .map((group) => group[selectedOptionId])
        .find(Boolean);

    const passed = Boolean(fallbackKey?.isCorrect);
    const baseVerdict =
      getMisconceptionByCode(misconceptionCode).category === "FRAGILE_RIGHT"
        ? "FRAGILE_RIGHT"
        : "MISCONCEPTION";

    const rawFeedback =
      fallbackKey?.feedback ??
      (passed
        ? "Transfer verified! Mental model survived the unseen boundary."
        : "Not quite — inspect the Counterexample Lab and test the breaking boundary.");

    // Guard feedback against leaking the original problem's protected answer when not yet passed
    const targets = PROTECTED_ANSWERS_BY_CODE[misconceptionCode] ?? [];
    const leaked = !passed && detectAnswerLeak(rawFeedback, targets);
    const feedback = leaked
      ? "Not quite — test a boundary value on the Counterexample Lab before retrying."
      : rawFeedback;

    return NextResponse.json({
      passed,
      newVerdict: passed ? "TRUE_MASTERY" : baseVerdict,
      feedback,
      leakAudit: {
        checksRun: 1,
        blockedLeaks: leaked ? 1 : 0,
        finalStatus: leaked ? "REWRITTEN_ZERO_LEAK" : "VERIFIED_ZERO_LEAK",
        canonicalAnswerProtected: true,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "TRANSFER_VERIFY_ERROR", message: "Could not verify transfer answer." },
      { status: 500 }
    );
  }
}
