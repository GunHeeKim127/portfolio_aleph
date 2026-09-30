import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authDB, databaseError } from "./database";
import { cookieName, cookieOptions, sessionTTL } from "./config";

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const randomToken = () => randomBytes(32).toString("base64url");
export const validToken = (token: string | undefined): token is string => !!token && /^[A-Za-z0-9_-]{43}$/.test(token);

export async function createSession(accountID: string) {
  const jar = await cookies();
  const previous = jar.get(cookieName("session"))?.value;
  const db = authDB();
  if (validToken(previous)) {
    const { error } = await db.from("portfolio_auth_sessions").delete().eq("token_hash", hashToken(previous));
    databaseError(error);
  }
  const token = randomToken();
  const { error } = await db.from("portfolio_auth_sessions").insert({
    token_hash: hashToken(token), account_id: accountID,
    expires_at: new Date(Date.now() + sessionTTL * 1000).toISOString(),
  });
  databaseError(error);
  jar.set(cookieName("session"), token, cookieOptions(sessionTTL));
}

export async function getSessionAccount() {
  const token = (await cookies()).get(cookieName("session"))?.value;
  if (!validToken(token)) return null;
  const { data, error } = await authDB().from("portfolio_auth_sessions")
    .select("account_id").eq("token_hash", hashToken(token))
    .gt("expires_at", new Date().toISOString()).maybeSingle();
  databaseError(error);
  if (!data) return null;
  const { data: account, error: accountError } = await authDB().from("portfolio_auth_accounts")
    .select("id, display_name, user_handle").eq("id", data.account_id).maybeSingle();
  databaseError(accountError);
  return account as { id: string; display_name: string; user_handle: string } | null;
}

export async function hasOwnerSession() { return !!(await getSessionAccount()); }

export async function requireOwner() {
  const account = await getSessionAccount();
  if (!account) redirect("/login");
  return account;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(cookieName("session"))?.value;
  if (validToken(token)) {
    const { error } = await authDB().from("portfolio_auth_sessions").delete().eq("token_hash", hashToken(token));
    databaseError(error);
  }
  jar.set(cookieName("session"), "", cookieOptions(0));
  jar.set(cookieName("challenge"), "", cookieOptions(0));
}
