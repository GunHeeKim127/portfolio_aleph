import { getSessionAccount } from "@/lib/auth/session";
import { getPrivateItems } from "@/lib/private-items";

export const runtime = "nodejs";
export async function GET(_request: Request, context: { params: Promise<{ accountId: string }> }) {
  const account = await getSessionAccount();
  if (!account) return Response.json({ error: "Passkey 로그인이 필요합니다." }, { status: 401 });
  const { accountId } = await context.params;
  if (accountId !== account.id) return Response.json({ error: "다른 계정의 자료에는 접근할 수 없습니다." }, { status: 403 });
  return Response.json({ items: await getPrivateItems(account.id) }, { headers: { "Cache-Control": "private, no-store" } });
}
