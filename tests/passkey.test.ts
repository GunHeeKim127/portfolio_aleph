import { beforeEach, expect, test, vi } from "vitest";
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { isoCBOR } from "@simplewebauthn/server/helpers";

vi.mock("server-only", () => ({}));
const state = vi.hoisted(() => ({
  pending: null as { challenge: string; bootstrap_hash: string | null; account_id: string | null; display_name: string | null; user_handle: string | null; credential_name: string | null } | null,
  stored: null as Record<string, unknown> | null,
  session: false, budget: true,
  jar: new Map<string, string>(),
  sessionHashes: new Set<string>(),
  registration: null as Record<string, unknown> | null,
}));
vi.mock("next/headers", () => ({ cookies: async () => ({
  get: (name: string) => state.jar.has(name) ? { value: state.jar.get(name) } : undefined,
  set: (name: string, value: string) => { state.jar.set(name, value); },
}) }));
vi.mock("@/lib/auth/database", () => ({
  databaseError: (error: unknown) => { if (error) throw new Error("DB failed"); },
  authDB: () => ({
    rpc: async (name: string, parameters: Record<string, unknown>) => {
      if (name === "portfolio_register_account" || name === "portfolio_add_passkey") state.registration = parameters;
      return { data: state.budget, error: null };
    },
    from: (table: string) => {
      let operation = "select";
      let insert: Record<string, unknown> = {};
      const filters: Record<string, unknown> = {};
      const query = {
        select: () => query,
        delete: () => { operation = "delete"; return query; },
        insert: (data: Record<string, unknown>) => { operation = "insert"; insert = data; return query; },
        update: (data: Record<string, unknown>) => { operation = "update"; insert = data; return query; },
        eq: (key: string, value: unknown) => { filters[key] = value; return query; },
        gt: () => query,
        single: () => query,
        maybeSingle: () => query,
        then: (resolve: (value: unknown) => void) => {
          let data: unknown = null;
          if (table === "portfolio_auth_challenges" && operation === "delete") { data = state.pending; state.pending = null; }
          if (table === "portfolio_passkey_credentials") {
            data = state.stored;
            if (operation === "update" && state.stored) Object.assign(state.stored, insert);
          }
          if (table === "portfolio_auth_accounts") data = { id: "owner", display_name: "시연 계정 A", user_handle: Buffer.from("portfolio-owner").toString("base64url") };
          if (table === "portfolio_auth_sessions") {
            if (operation === "insert") { state.session = true; state.sessionHashes.add(insert.token_hash as string); }
            if (operation === "delete") state.sessionHashes.delete(filters.token_hash as string);
            if (operation === "select" && state.sessionHashes.has(filters.token_hash as string)) data = { account_id: "owner" };
          }
          return Promise.resolve(resolve({ data, error: null }));
        },
      };
      return query;
    },
  }),
}));

import { passkeyRoute } from "@/lib/auth/passkey";
import { destroySession, hasOwnerSession } from "@/lib/auth/session";
import { cookieName, cookieOptions } from "@/lib/auth/config";
import { readJSON } from "@/lib/auth/http";

const hash = (data: string | Buffer) => createHash("sha256").update(data).digest();
const keys = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const jwk = keys.publicKey.export({ format: "jwk" });
const cose = Buffer.concat([
  Buffer.from("a5010203262001215820", "hex"), Buffer.from(jwk.x!, "base64url"),
  Buffer.from("225820", "hex"), Buffer.from(jwk.y!, "base64url"),
]);
const id = randomBytes(32).toString("base64url");
const challenge = randomBytes(32).toString("base64url");

function assertion({ uv = true, origin = "https://portfolio.test", counter = 1, rp = "portfolio.test", suppliedChallenge = challenge } = {}): AuthenticationResponseJSON {
  const client = Buffer.from(JSON.stringify({ type: "webauthn.get", challenge: suppliedChallenge, origin }));
  const count = Buffer.alloc(4); count.writeUInt32BE(counter);
  const auth = Buffer.concat([hash(rp), Buffer.from([uv ? 5 : 1]), count]);
  const signature = sign("sha256", Buffer.concat([auth, hash(client)]), keys.privateKey);
  return { id, rawId: id, type: "public-key", clientExtensionResults: {}, response: {
    clientDataJSON: client.toString("base64url"), authenticatorData: auth.toString("base64url"),
    signature: signature.toString("base64url"), userHandle: Buffer.from("portfolio-owner").toString("base64url"),
  } };
}
const request = (body: unknown, origin = "https://portfolio.test") => new Request(`${origin}/api/auth/login/verify`, {
  method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(body),
});

beforeEach(() => {
  process.env.WEBAUTHN_ORIGIN = "https://portfolio.test";
  process.env.WEBAUTHN_RP_ID = "portfolio.test";
  process.env.PASSKEY_BOOTSTRAP_TOKEN = "b".repeat(43);
  process.env.PASSKEY_BOOTSTRAP_EXPIRES_AT = new Date(Date.now() + 60000).toISOString();
  state.pending = { challenge, bootstrap_hash: null, account_id: null, display_name: null, user_handle: null, credential_name: null };
  state.stored = { credential_id: id, account_id: "owner", public_key: cose.toString("base64url"), counter: 0, transports: ["internal"] };
  state.jar.clear(); state.jar.set(cookieName("challenge"), "a".repeat(43));
  state.session = false; state.budget = true; state.sessionHashes.clear();
  state.registration = null;
});

test("real none-attestation registration stores only public credential material", async () => {
  const rawID = Buffer.from(id, "base64url");
  const length = Buffer.alloc(2); length.writeUInt16BE(rawID.length);
  const authData = Buffer.concat([hash("portfolio.test"), Buffer.from([0x45]), Buffer.alloc(4), Buffer.alloc(16), length, rawID, cose]);
  const object = new Map<string, string | Map<string, never> | Uint8Array<ArrayBuffer>>([
    ["fmt", "none"], ["attStmt", new Map<string, never>()], ["authData", new Uint8Array(authData)],
  ]);
  const response = { id, rawId: id, type: "public-key", clientExtensionResults: {}, response: {
    clientDataJSON: Buffer.from(JSON.stringify({ type: "webauthn.create", challenge, origin: "https://portfolio.test" })).toString("base64url"),
    attestationObject: Buffer.from(isoCBOR.encode(object)).toString("base64url"), transports: ["internal"],
  } };
  state.pending = { challenge, bootstrap_hash: hash("b".repeat(43)).toString("hex"), account_id: "owner", display_name: "시연 계정 A", user_handle: Buffer.from("portfolio-owner").toString("base64url"), credential_name: "노트북 Passkey" };
  expect((await passkeyRoute(request({ response }), "register-verify")).status).toBe(200);
  expect(state.registration).toEqual({ p_account_id: "owner", p_display_name: "시연 계정 A", p_user_handle: Buffer.from("portfolio-owner").toString("base64url"), p_credential_name: "노트북 Passkey", p_credential_id: id, p_public_key: cose.toString("base64url"), p_counter: 0, p_transports: ["internal"] });
  expect(state.session).toBe(true);
});

test("real signed assertion creates a revocable session; replay fails", async () => {
  const response = assertion();
  expect((await passkeyRoute(request({ response }), "login-verify")).status).toBe(200);
  expect(state.stored?.counter).toBe(1);
  expect(await hasOwnerSession()).toBe(true);
  const token = state.jar.get(cookieName("session"))!;
  expect(state.sessionHashes.has(token)).toBe(false);
  expect((await passkeyRoute(request({ response }), "login-verify")).status).toBe(400);
  await destroySession();
  state.jar.set(cookieName("session"), token);
  expect(await hasOwnerSession()).toBe(false);
});

test.each([
  { uv: false }, { origin: "https://evil.test" }, { rp: "evil.test" },
  { suppliedChallenge: "wrong" },
])("invalid signed assertion fails and consumes challenge: %j", async (options) => {
  expect((await passkeyRoute(request({ response: assertion(options) }), "login-verify")).status).toBe(401);
  expect(state.session).toBe(false);
  expect(state.pending).toBeNull();
});

test("tampered signature, wrong credential, and stale counter are rejected", async () => {
  const response = assertion(); response.response.signature = randomBytes(64).toString("base64url");
  expect((await passkeyRoute(request({ response }), "login-verify")).status).toBe(401);
  state.jar.set(cookieName("challenge"), "a".repeat(43)); state.pending = { challenge, bootstrap_hash: null, account_id: null, display_name: null, user_handle: null, credential_name: null };
  const other = assertion(); other.id = "unregistered";
  expect((await passkeyRoute(request({ response: other }), "login-verify")).status).toBe(401);
  state.jar.set(cookieName("challenge"), "a".repeat(43)); state.pending = { challenge, bootstrap_hash: null, account_id: null, display_name: null, user_handle: null, credential_name: null };
  state.stored!.counter = 2;
  expect((await passkeyRoute(request({ response: assertion({ counter: 1 }) }), "login-verify")).status).toBe(401);
  expect(state.session).toBe(false);
});

test("cross-origin and rate-limited requests are rejected", async () => {
  expect((await passkeyRoute(request({}, "https://evil.test"), "login-options")).status).toBe(403);
  state.budget = false;
  expect((await passkeyRoute(request({}), "login-options")).status).toBe(429);
});

test("bootstrap code is required and expires; removing it invalidates an in-flight registration", async () => {
  expect((await passkeyRoute(request({ bootstrapToken: "wrong" }), "register-options")).status).toBe(403);
  process.env.PASSKEY_BOOTSTRAP_EXPIRES_AT = new Date(0).toISOString();
  expect((await passkeyRoute(request({ bootstrapToken: "b".repeat(43) }), "register-options")).status).toBe(403);
  delete process.env.PASSKEY_BOOTSTRAP_TOKEN;
  state.pending = { challenge, bootstrap_hash: hash("b".repeat(43)).toString("hex"), account_id: "owner", display_name: "시연 계정 A", user_handle: Buffer.from("portfolio-owner").toString("base64url"), credential_name: "노트북 Passkey" };
  expect((await passkeyRoute(request({}), "register-verify")).status).toBe(403);
});

test("cookies are HttpOnly, same-site, and HTTPS-secure; oversized bodies are rejected", async () => {
  expect(cookieOptions(60)).toMatchObject({ httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 });
  await expect(readJSON(request({ data: "x".repeat(32769) }))).rejects.toMatchObject({ status: 413 });
});
