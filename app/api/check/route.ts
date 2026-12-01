import { z } from "zod";
import { checkInput, MAX_INPUT_LENGTH } from "@/lib/check";
import type { CheckResult } from "@/lib/check/types";
import { isRateLimited, serverDeps } from "@/lib/server";

const bodySchema = z.object({ input: z.string().trim().min(1).max(MAX_INPUT_LENGTH) });

export type ApiError = "invalid_input" | "too_long" | "rate_limited" | "internal";
export type ApiResponse =
  | { success: true; data: CheckResult; error: null }
  | { success: false; data: null; error: ApiError };

function reply(body: ApiResponse, status = 200): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request): Promise<Response> {
  const clientId = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientId)) return reply({ success: false, data: null, error: "rate_limited" }, 429);

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return reply({ success: false, data: null, error: "invalid_input" }, 400);
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const tooLong = parsed.error.issues.some((i) => i.code === "too_big");
    return reply({ success: false, data: null, error: tooLong ? "too_long" : "invalid_input" }, 400);
  }

  try {
    const result = await checkInput(parsed.data.input, serverDeps);
    // Log only the verdict and which rules fired — never what the user pasted.
    console.info(
      JSON.stringify({ event: "check", level: result.level, kind: result.kind, codes: result.signals.map((s) => s.code) }),
    );
    return reply({ success: true, data: result, error: null });
  } catch (error: unknown) {
    console.error(JSON.stringify({ event: "check_failed", message: error instanceof Error ? error.message : "unknown" }));
    return reply({ success: false, data: null, error: "internal" }, 500);
  }
}
