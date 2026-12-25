import { PRESET_REPORTS } from "@/data/presets";
import type {
  DiagnoseRequest,
  DiagnosticReport,
  TransferVerifyRequest,
  TransferVerifyResponse,
} from "@/lib/types";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/**
 * Synchronous preset lookup so tab/preset switching NEVER triggers a skeleton flash.
 * Transfer answer keys live exclusively server-side in `src/data/transferKeys.ts`
 * and are never included in `PRESET_REPORTS` or client bundles.
 */
export function getPresetReportSync(presetId: string): DiagnosticReport {
  const base = PRESET_REPORTS[presetId] ?? PRESET_REPORTS["fragile-sqrt"];
  return {
    ...base,
    executionMode: USE_MOCK ? "MOCK_PREVIEW" : "VERIFIED_CACHED_HYBRID",
  };
}

export async function diagnoseWork(req: DiagnoseRequest): Promise<DiagnosticReport> {
  if (USE_MOCK && req.presetId && PRESET_REPORTS[req.presetId]) {
    return getPresetReportSync(req.presetId);
  }

  const res = await fetch("/api/diagnose", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(errBody.message || `Diagnosis failed (${res.status})`);
  }
  return (await res.json()) as DiagnosticReport;
}

export async function verifyTransfer(
  req: TransferVerifyRequest
): Promise<TransferVerifyResponse> {
  const res = await fetch("/api/verify-transfer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    throw new Error(`Transfer verification failed (${res.status})`);
  }
  return (await res.json()) as TransferVerifyResponse;
}
