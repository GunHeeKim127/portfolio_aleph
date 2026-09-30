import "server-only";
import { NextResponse } from "next/server";
import { authConfig } from "./config";
import { authDB, databaseError } from "./database";

export class AuthError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

export function failure(error: unknown) {
  if (error instanceof AuthError) return json({ error: error.message }, error.status);
  // Never log request bodies, bootstrap codes, cookies, credentials, or Supabase errors.
  console.error("Passkey request failed; check server environment and database configuration.");
  return json({ error: "인증 서비스를 사용할 수 없습니다. 서버 설정을 확인해 주세요." }, 503);
}

export function sameOrigin(request: Request) {
  if (request.headers.get("origin") !== authConfig().origin || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new AuthError(403, "허용되지 않은 요청입니다.");
  }
}

export async function readJSON(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new AuthError(415, "JSON 요청이 필요합니다.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new AuthError(400, "요청 내용이 없습니다.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 32768) {
      await reader.cancel();
      throw new AuthError(413, "요청이 너무 큽니다.");
    }
    chunks.push(value);
  }
  try {
    const result: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error();
    return result as Record<string, unknown>;
  } catch { throw new AuthError(400, "잘못된 요청입니다."); }
}

// A database-backed global budget also works across multiple server instances.
// Do not trust client-controlled X-Forwarded-For as an IP rate-limit identity.
export async function rateLimit(bucket: "register-options" | "register-verify" | "login-options" | "login-verify" | "add-options" | "add-verify") {
  const normalized = bucket.startsWith("add-") ? bucket.replace("add-", "register-") : bucket;
  const { data, error } = await authDB().rpc("portfolio_auth_rate_limit", { p_bucket: normalized });
  databaseError(error);
  if (data !== true) throw new AuthError(429, "요청이 많습니다. 1분 후 다시 시도해 주세요.");
}
