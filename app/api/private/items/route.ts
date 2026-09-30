import { getSessionAccount } from "@/lib/auth/session";
import { getPrivateItems } from "@/lib/private-items";

export const runtime = "nodejs";

export async function GET() {
  const account = await getSessionAccount();
  if (!account) {
    return Response.json(
      { error: "Passkey 로그인이 필요합니다." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(
    { account: { id: account.id, displayName: account.display_name }, items: await getPrivateItems(account.id) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
