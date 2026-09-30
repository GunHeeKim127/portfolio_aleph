import { getSessionAccount } from "@/lib/auth/session";
import { authDB, databaseError } from "@/lib/auth/database";
import { AuthError, failure, json, readJSON, sameOrigin } from "@/lib/auth/http";

export const runtime = "nodejs";

export async function GET() {
  try {
    const account = await getSessionAccount();
    if (!account) throw new AuthError(401, "로그인이 필요합니다.");
    const { data, error } = await authDB().from("portfolio_passkey_credentials")
      .select("credential_id, name, created_at, last_used_at").eq("account_id", account.id).order("created_at");
    databaseError(error);
    return json({ account: { id: account.id, displayName: account.display_name }, credentials: data ?? [] });
  } catch (error) { return failure(error); }
}

export async function DELETE(request: Request) {
  try {
    sameOrigin(request);
    const account = await getSessionAccount();
    if (!account) throw new AuthError(401, "로그인이 필요합니다.");
    const body = await readJSON(request);
    if (typeof body.credentialID !== "string" || body.credentialID.length > 2048) throw new AuthError(400, "삭제할 Passkey가 올바르지 않습니다.");
    const { data, error } = await authDB().rpc("portfolio_delete_passkey", { p_account_id: account.id, p_credential_id: body.credentialID });
    databaseError(error);
    if (data !== true) throw new AuthError(409, "마지막 Passkey는 삭제할 수 없습니다. 다른 Passkey를 먼저 등록하세요.");
    return json({ deleted: true });
  } catch (error) { return failure(error); }
}
