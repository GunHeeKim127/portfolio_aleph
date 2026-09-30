import { destroySession } from "@/lib/auth/session";
import { failure, json, sameOrigin } from "@/lib/auth/http";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await destroySession();
    return json({ success: true });
  } catch (error) { return failure(error); }
}
