import "server-only";
import { cookies } from "next/headers";
import { challengeTTL, cookieName, cookieOptions } from "./config";
import { authDB, databaseError } from "./database";
import { AuthError } from "./http";
import { hashToken, randomToken, validToken } from "./session";

export type ChallengeContext = {
  bootstrapHash?: string | null;
  accountID?: string | null;
  displayName?: string | null;
  userHandle?: string | null;
  credentialName?: string | null;
};

export async function saveChallenge(kind: "register" | "login", challenge: string, context: ChallengeContext = {}) {
  const jar = await cookies();
  const db = authDB();
  const previous = jar.get(cookieName("challenge"))?.value;
  if (validToken(previous)) {
    const { error } = await db.from("portfolio_auth_challenges").delete().eq("token_hash", hashToken(previous));
    databaseError(error);
  }
  const token = randomToken();
  const { error } = await db.from("portfolio_auth_challenges").insert({
    token_hash: hashToken(token), kind, challenge,
    bootstrap_hash: context.bootstrapHash ?? null,
    account_id: context.accountID ?? null,
    display_name: context.displayName ?? null,
    user_handle: context.userHandle ?? null,
    credential_name: context.credentialName ?? null,
    expires_at: new Date(Date.now() + challengeTTL * 1000).toISOString(),
  });
  databaseError(error);
  jar.set(cookieName("challenge"), token, cookieOptions(challengeTTL));
}

export async function consumeChallenge(kind: "register" | "login") {
  const jar = await cookies();
  const token = jar.get(cookieName("challenge"))?.value;
  jar.set(cookieName("challenge"), "", cookieOptions(0));
  if (!validToken(token)) throw new AuthError(400, "인증을 처음부터 다시 시작해 주세요.");
  // DELETE ... RETURNING consumes the challenge atomically, including on failed verification.
  const { data, error } = await authDB().from("portfolio_auth_challenges").delete()
    .eq("token_hash", hashToken(token)).eq("kind", kind)
    .gt("expires_at", new Date().toISOString())
    .select("challenge, bootstrap_hash, account_id, display_name, user_handle, credential_name").maybeSingle();
  databaseError(error);
  if (!data) throw new AuthError(400, "인증 요청이 만료되었거나 이미 사용되었습니다.");
  return data as {
    challenge: string; bootstrap_hash: string | null; account_id: string | null;
    display_name: string | null; user_handle: string | null; credential_name: string | null;
  };
}
