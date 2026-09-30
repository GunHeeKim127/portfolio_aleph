import "server-only";
import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import {
  generateRegistrationOptions, verifyRegistrationResponse,
  generateAuthenticationOptions, verifyAuthenticationResponse,
  type RegistrationResponseJSON, type AuthenticationResponseJSON,
  type AuthenticatorTransportFuture,
} from "@simplewebauthn/server";
import { authConfig } from "./config";
import { authDB, databaseError } from "./database";
import { AuthError, failure, json, rateLimit, readJSON, sameOrigin } from "./http";
import { consumeChallenge, saveChallenge } from "./challenge";
import { createSession, getSessionAccount, hashToken } from "./session";

type StoredCredential = { credential_id: string; account_id: string; public_key: string; counter: number; transports: AuthenticatorTransportFuture[] };

function bootstrapHash() {
  const secret = process.env.PASSKEY_BOOTSTRAP_TOKEN;
  const until = Date.parse(process.env.PASSKEY_BOOTSTRAP_EXPIRES_AT || "");
  if (!secret || secret.length < 43 || !Number.isFinite(until) || until <= Date.now()) throw new AuthError(403, "신규 계정 등록이 비활성화되어 있습니다.");
  return hashToken(secret);
}

function checkBootstrap(input: unknown) {
  const expected = bootstrapHash();
  if (typeof input !== "string" || !timingSafeEqual(Buffer.from(hashToken(input)), Buffer.from(expected))) throw new AuthError(403, "등록 코드가 올바르지 않습니다.");
  return expected;
}

function label(input: unknown, field: string) {
  if (typeof input !== "string") throw new AuthError(400, `${field}을 입력해 주세요.`);
  const value = input.trim();
  if (value.length < 2 || value.length > 40) throw new AuthError(400, `${field}은 2~40자로 입력해 주세요.`);
  return value;
}

async function credentialByID(id: string) {
  const { data, error } = await authDB().from("portfolio_passkey_credentials").select("credential_id, account_id, public_key, counter, transports").eq("credential_id", id).maybeSingle();
  databaseError(error);
  return data as StoredCredential | null;
}

async function accountByID(id: string) {
  const { data, error } = await authDB().from("portfolio_auth_accounts").select("id, display_name, user_handle").eq("id", id).maybeSingle();
  databaseError(error);
  return data as { id: string; display_name: string; user_handle: string } | null;
}

function responseBody(body: Record<string, unknown>) {
  const response = body.response;
  if (!response || typeof response !== "object" || Array.isArray(response) || !("id" in response) || typeof response.id !== "string" || response.id.length > 2048 || !("type" in response) || response.type !== "public-key") throw new AuthError(400, "잘못된 Passkey 응답입니다.");
  return response;
}

async function initialRegistrationOptions(body: Record<string, unknown>) {
  const digest = checkBootstrap(body.bootstrapToken);
  const displayName = label(body.displayName, "계정 이름");
  const credentialName = label(body.credentialName, "Passkey 이름");
  const { count, error } = await authDB().from("portfolio_auth_accounts").select("id", { count: "exact", head: true });
  databaseError(error);
  if ((count ?? 0) >= 2) throw new AuthError(403, "시연 계정 두 개가 이미 등록되었습니다.");
  const accountID = randomUUID();
  const userHandle = randomBytes(32).toString("base64url");
  const { rpID, rpName } = authConfig();
  const options = await generateRegistrationOptions({
    rpID, rpName, userID: new Uint8Array(Buffer.from(userHandle, "base64url")), userName: displayName, userDisplayName: displayName,
    attestationType: "none", timeout: 60000,
    authenticatorSelection: { residentKey: "required", userVerification: "required" }, supportedAlgorithmIDs: [-7, -257],
  });
  await saveChallenge("register", options.challenge, { bootstrapHash: digest, accountID, displayName, userHandle, credentialName });
  return json(options);
}

async function verifyRegistration(body: Record<string, unknown>, additional: boolean) {
  const pending = await consumeChallenge("register");
  if (!pending.account_id || !pending.user_handle || !pending.credential_name) throw new AuthError(400, "등록 정보를 찾을 수 없습니다.");
  if (additional) {
    const session = await getSessionAccount();
    if (!session || session.id !== pending.account_id) throw new AuthError(401, "로그인이 필요합니다.");
  } else if (!pending.bootstrap_hash || pending.bootstrap_hash !== bootstrapHash()) throw new AuthError(403, "등록 권한이 만료되었습니다.");
  const response = responseBody(body) as RegistrationResponseJSON;
  const { origin, rpID } = authConfig();
  let result;
  try { result = await verifyRegistrationResponse({ response, expectedChallenge: pending.challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true }); }
  catch { throw new AuthError(400, "Passkey 등록을 검증하지 못했습니다. 다시 시도해 주세요."); }
  if (!result.verified || !result.registrationInfo) throw new AuthError(400, "Passkey 등록에 실패했습니다.");
  const created = result.registrationInfo.credential;
  const common = { p_account_id: pending.account_id, p_credential_id: created.id, p_public_key: Buffer.from(created.publicKey).toString("base64url"), p_counter: created.counter, p_transports: created.transports || [] };
  const rpc = additional ? "portfolio_add_passkey" : "portfolio_register_account";
  const parameters = additional ? { ...common, p_name: pending.credential_name } : { ...common, p_display_name: pending.display_name, p_user_handle: pending.user_handle, p_credential_name: pending.credential_name };
  const { data, error } = await authDB().rpc(rpc, parameters);
  databaseError(error);
  if (data !== true) throw new AuthError(409, additional ? "Passkey를 추가하지 못했습니다." : "계정을 더 등록할 수 없습니다.");
  await createSession(pending.account_id);
  return json({ verified: true });
}

async function additionalRegistrationOptions(body: Record<string, unknown>) {
  const account = await getSessionAccount();
  if (!account) throw new AuthError(401, "로그인이 필요합니다.");
  const credentialName = label(body.credentialName, "Passkey 이름");
  const { data, error } = await authDB().from("portfolio_passkey_credentials").select("credential_id, transports").eq("account_id", account.id);
  databaseError(error);
  const { rpID, rpName } = authConfig();
  const options = await generateRegistrationOptions({
    rpID, rpName, userID: new Uint8Array(Buffer.from(account.user_handle, "base64url")), userName: account.display_name, userDisplayName: account.display_name,
    attestationType: "none", timeout: 60000,
    excludeCredentials: (data ?? []).map((item) => ({ id: item.credential_id, transports: item.transports })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" }, supportedAlgorithmIDs: [-7, -257],
  });
  await saveChallenge("register", options.challenge, { accountID: account.id, displayName: account.display_name, userHandle: account.user_handle, credentialName });
  return json(options);
}

async function loginOptions() {
  const { count, error } = await authDB().from("portfolio_passkey_credentials").select("credential_id", { count: "exact", head: true });
  databaseError(error);
  if (!count) throw new AuthError(403, "등록된 Passkey가 없습니다.");
  const options = await generateAuthenticationOptions({ rpID: authConfig().rpID, userVerification: "required", timeout: 60000 });
  await saveChallenge("login", options.challenge);
  return json(options);
}

async function loginVerify(body: Record<string, unknown>) {
  const pending = await consumeChallenge("login");
  const response = responseBody(body) as AuthenticationResponseJSON;
  const stored = await credentialByID(response.id);
  if (!stored) throw new AuthError(401, "등록된 Passkey가 아닙니다.");
  const account = await accountByID(stored.account_id);
  if (!account) throw new AuthError(401, "계정을 찾을 수 없습니다.");
  if (!response.response?.userHandle || response.response.userHandle !== account.user_handle) throw new AuthError(401, "계정 확인에 실패했습니다.");
  const { origin, rpID } = authConfig();
  let result;
  try {
    result = await verifyAuthenticationResponse({ response, expectedChallenge: pending.challenge, expectedOrigin: origin, expectedRPID: rpID, credential: { id: stored.credential_id, publicKey: new Uint8Array(Buffer.from(stored.public_key, "base64url")), counter: stored.counter, transports: stored.transports }, requireUserVerification: true });
  } catch { throw new AuthError(401, "Passkey 인증에 실패했습니다. 다시 시도해 주세요."); }
  if (!result.verified) throw new AuthError(401, "Passkey 인증에 실패했습니다.");
  const { data, error } = await authDB().from("portfolio_passkey_credentials").update({ counter: result.authenticationInfo.newCounter, last_used_at: new Date().toISOString() }).eq("account_id", account.id).eq("credential_id", stored.credential_id).eq("counter", stored.counter).select("credential_id").maybeSingle();
  databaseError(error);
  if (!data) throw new AuthError(409, "다른 인증 요청이 처리되었습니다. 다시 로그인해 주세요.");
  await createSession(account.id);
  return json({ verified: true });
}

export type PasskeyOperation = "register-options" | "register-verify" | "login-options" | "login-verify" | "add-options" | "add-verify";
export async function passkeyRoute(request: Request, operation: PasskeyOperation) {
  try {
    sameOrigin(request);
    await rateLimit(operation);
    const body = await readJSON(request);
    switch (operation) {
      case "register-options": return await initialRegistrationOptions(body);
      case "register-verify": return await verifyRegistration(body, false);
      case "add-options": return await additionalRegistrationOptions(body);
      case "add-verify": return await verifyRegistration(body, true);
      case "login-options": return await loginOptions();
      case "login-verify": return await loginVerify(body);
    }
  } catch (error) { return failure(error); }
}
