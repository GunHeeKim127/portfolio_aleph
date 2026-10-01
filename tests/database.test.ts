import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, beforeEach, afterAll, expect, test } from "vitest";

let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;");
  await db.exec(readFileSync(new URL("../supabase/migrations/202609290001_portfolio_passkeys.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202609300002_multi_account_passkeys.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202609300003_private_items_crud.sql", import.meta.url), "utf8"));
}, 30000);
beforeEach(async () => {
  await db.exec("reset role; truncate public.portfolio_private_items, public.portfolio_passkey_credentials, public.portfolio_auth_sessions, public.portfolio_auth_challenges, public.portfolio_auth_rate_buckets, public.portfolio_auth_accounts cascade;");
});
afterAll(async () => { await db.close(); });

test("anonymous and authenticated roles cannot access any auth table or RPC", async () => {
  for (const role of ["anon", "authenticated"]) {
    await db.exec(`set role ${role}`);
    for (const table of ["portfolio_auth_accounts", "portfolio_passkey_credentials", "portfolio_auth_challenges", "portfolio_auth_sessions", "portfolio_auth_rate_buckets", "portfolio_private_items"]) {
      await expect(db.query(`select * from public.${table}`)).rejects.toThrow(/permission denied/);
      await expect(db.query(`delete from public.${table}`)).rejects.toThrow(/permission denied/);
    }
    await expect(db.query("select public.portfolio_register_account('a','A 계정','handle','노트북','id','key',0,'{}')")).rejects.toThrow(/permission denied/);
    await expect(db.query("select public.portfolio_auth_rate_limit('login-options')")).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  }
});

test("at most two accounts register and each receives isolated demo data", async () => {
  await db.exec("set role service_role");
  const register = (id: string) => db.query<{ ok: boolean }>("select public.portfolio_register_account($1,$2,$3,'노트북',$4,'key',0,'{}') as ok", [id, `${id} 계정`, `${id}-handle`, `${id}-credential`]);
  expect((await register("first")).rows[0].ok).toBe(true);
  expect((await register("second")).rows[0].ok).toBe(true);
  expect((await register("third")).rows[0].ok).toBe(false);
  const counts = await db.query<{ account_id: string; count: number }>("select account_id, count(*)::int count from public.portfolio_private_items group by account_id order by account_id");
  expect(counts.rows).toEqual([{ account_id: "first", count: 3 }, { account_id: "second", count: 3 }]);
});

test("failed credential insert rolls back account and private data", async () => {
  await expect(db.query("select public.portfolio_register_account('id','계정 이름','handle','노트북','credential','key',-1,'{}')")).rejects.toThrow();
  expect((await db.query("select * from public.portfolio_auth_accounts")).rows).toHaveLength(0);
});

test("challenge consume is single-use; expired and wrong-purpose challenges fail", async () => {
  await db.exec("set role service_role");
  await db.query("insert into public.portfolio_auth_challenges(token_hash,kind,challenge,expires_at) values ($1,'login','challenge',now() + interval '5 minutes')", ["a".repeat(64)]);
  const consume = (kind: string) => db.query("delete from public.portfolio_auth_challenges where token_hash=$1 and kind=$2 and expires_at > now() returning challenge", ["a".repeat(64), kind]);
  expect((await consume("register")).rows).toHaveLength(0);
  const results = await Promise.all([consume("login"), consume("login")]);
  expect(results.reduce((sum, r) => sum + r.rows.length, 0)).toBe(1);
  await db.query("insert into public.portfolio_auth_challenges(token_hash,kind,challenge,expires_at) values ($1,'login','expired',now() - interval '1 second')", ["a".repeat(64)]);
  expect((await consume("login")).rows).toHaveLength(0);
});

test("rate limit persists in the DB and rejects unknown buckets", async () => {
  await db.exec("set role service_role");
  const rate = (bucket: string) => db.query<{ ok: boolean }>("select public.portfolio_auth_rate_limit($1) as ok", [bucket]);
  expect((await rate("arbitrary-client-value")).rows[0].ok).toBe(false);
  for (let i = 0; i < 10; i++) expect((await rate("register-options")).rows[0].ok).toBe(true);
  expect((await rate("register-options")).rows[0].ok).toBe(false);
});

test("counter compare-and-set does not roll a counter back", async () => {
  await db.exec("set role service_role; select public.portfolio_register_account('owner','소유자 계정','handle','노트북','id','key',1,'{}');");
  const update = (next: number) => db.query("update public.portfolio_passkey_credentials set counter=$1 where account_id='owner' and counter=1 returning counter", [next]);
  expect((await update(3)).rows).toHaveLength(1);
  expect((await update(2)).rows).toHaveLength(0);
});

test("multiple named Passkeys are listed and the last one cannot be deleted", async () => {
  await db.exec("set role service_role; select public.portfolio_register_account('owner','소유자 계정','handle','노트북','first','key',0,'{}'); select public.portfolio_add_passkey('owner','휴대폰','second','key2',0,'{}');");
  const rows = await db.query<{ name: string }>("select name from public.portfolio_passkey_credentials where account_id='owner' order by name");
  expect(rows.rows.map((row) => row.name)).toEqual(["노트북", "휴대폰"]);
  expect((await db.query<{ ok: boolean }>("select public.portfolio_delete_passkey('owner','first') ok")).rows[0].ok).toBe(true);
  expect((await db.query<{ ok: boolean }>("select public.portfolio_delete_passkey('owner','second') ok")).rows[0].ok).toBe(false);
});

test("service role can manage only explicitly account-scoped private items", async () => {
  await db.exec("set role service_role; select public.portfolio_register_account('first','첫 계정','first-handle','노트북','first-key','key',0,'{}'); select public.portfolio_register_account('second','둘째 계정','second-handle','휴대폰','second-key','key',0,'{}');");
  await db.query("insert into public.portfolio_private_items(account_id,category,title,description) values ('first','MEMO','첫 계정 추가 자료','첫 계정에서 만든 내용')");
  await db.query("update public.portfolio_private_items set title='첫 계정 수정 자료' where account_id='first' and title='첫 계정 추가 자료'");
  const first = await db.query<{ title: string }>("select title from public.portfolio_private_items where account_id='first' order by id");
  const second = await db.query<{ title: string }>("select title from public.portfolio_private_items where account_id='second' order by id");
  expect(first.rows).toHaveLength(4);
  expect(first.rows.some((row) => row.title === "첫 계정 수정 자료")).toBe(true);
  expect(second.rows).toHaveLength(3);
  expect(second.rows.some((row) => row.title === "첫 계정 수정 자료")).toBe(false);
  await db.query("delete from public.portfolio_private_items where account_id='first' and title='첫 계정 수정 자료'");
  expect((await db.query("select id from public.portfolio_private_items where account_id='first'")).rows).toHaveLength(3);
});
