import { passkeyRoute } from "@/lib/auth/passkey";
export const runtime = "nodejs";
export async function POST(request: Request) { return passkeyRoute(request, "register-options"); }
