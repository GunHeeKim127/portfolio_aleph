import { getSessionAccount } from "@/lib/auth/session";
import {
  createPrivateItem,
  deletePrivateItem,
  getPrivateItems,
  updatePrivateItem,
  type PrivateItemInput,
} from "@/lib/private-items";
import { readJSON, sameOrigin } from "@/lib/auth/http";

export const runtime = "nodejs";

const responseHeaders = { "Cache-Control": "private, no-store" };

function cleanText(value: unknown, minimum: number, maximum: number) {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned.length >= minimum && cleaned.length <= maximum ? cleaned : null;
}

function itemInput(body: Record<string, unknown>): PrivateItemInput | null {
  const category = cleanText(body.category, 2, 40);
  const title = cleanText(body.title, 2, 80);
  const description = cleanText(body.description, 2, 500);
  return category && title && description ? { category, title, description } : null;
}

function itemID(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
}

async function accountOrUnauthorized() {
  return getSessionAccount();
}

export async function GET() {
  const account = await accountOrUnauthorized();
  if (!account) {
    return Response.json(
      { error: "Passkey 로그인이 필요합니다." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(
    { account: { id: account.id, displayName: account.display_name }, items: await getPrivateItems(account.id) },
    { headers: responseHeaders },
  );
}

export async function POST(request: Request) {
  const account = await accountOrUnauthorized();
  if (!account) return Response.json({ error: "Passkey 로그인이 필요합니다." }, { status: 401, headers: responseHeaders });
  try {
    sameOrigin(request);
    const input = itemInput(await readJSON(request));
    if (!input) return Response.json({ error: "분류·제목·설명의 길이를 확인해 주세요." }, { status: 400, headers: responseHeaders });
    return Response.json({ item: await createPrivateItem(account.id, input) }, { status: 201, headers: responseHeaders });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
    return Response.json({ error: status === 413 ? "요청 내용이 너무 큽니다." : "자료를 저장하지 못했습니다." }, { status, headers: responseHeaders });
  }
}

export async function PATCH(request: Request) {
  const account = await accountOrUnauthorized();
  if (!account) return Response.json({ error: "Passkey 로그인이 필요합니다." }, { status: 401, headers: responseHeaders });
  try {
    sameOrigin(request);
    const body = await readJSON(request);
    const id = itemID(body.id);
    const input = itemInput(body);
    if (!id || !input) return Response.json({ error: "수정할 자료와 입력값을 확인해 주세요." }, { status: 400, headers: responseHeaders });
    const item = await updatePrivateItem(account.id, id, input);
    if (!item) return Response.json({ error: "이 계정에서 수정할 수 있는 자료가 아닙니다." }, { status: 404, headers: responseHeaders });
    return Response.json({ item }, { headers: responseHeaders });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
    return Response.json({ error: status === 413 ? "요청 내용이 너무 큽니다." : "자료를 수정하지 못했습니다." }, { status, headers: responseHeaders });
  }
}

export async function DELETE(request: Request) {
  const account = await accountOrUnauthorized();
  if (!account) return Response.json({ error: "Passkey 로그인이 필요합니다." }, { status: 401, headers: responseHeaders });
  try {
    sameOrigin(request);
    const body = await readJSON(request);
    const id = itemID(body.id);
    if (!id) return Response.json({ error: "삭제할 자료를 확인해 주세요." }, { status: 400, headers: responseHeaders });
    const result = await deletePrivateItem(account.id, id);
    if (result.status === "minimum") return Response.json({ error: "과제 검증을 위해 비공개 자료를 최소 3개 유지해야 합니다." }, { status: 409, headers: responseHeaders });
    if (result.status === "missing") return Response.json({ error: "이 계정에서 삭제할 수 있는 자료가 아닙니다." }, { status: 404, headers: responseHeaders });
    return Response.json({ ok: true }, { headers: responseHeaders });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
    return Response.json({ error: status === 413 ? "요청 내용이 너무 큽니다." : "자료를 삭제하지 못했습니다." }, { status, headers: responseHeaders });
  }
}
