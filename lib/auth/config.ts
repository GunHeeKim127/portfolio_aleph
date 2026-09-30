import "server-only";

export function authConfig() {
  const origin = process.env.WEBAUTHN_ORIGIN;
  const rpID = process.env.WEBAUTHN_RP_ID;
  if (!origin || !rpID) throw new Error("WebAuthn environment is missing");
  const url = new URL(origin);
  if (url.origin !== origin || url.username || url.password || url.hostname !== rpID ||
      (url.protocol !== "https:" && !(url.protocol === "http:" && rpID === "localhost"))) {
    throw new Error("WebAuthn requires an exact HTTPS origin and matching RP hostname (localhost excepted)");
  }
  return { origin, rpID, rpName: process.env.WEBAUTHN_RP_NAME || "GH Portfolio" };
}

export const sessionTTL = 60 * 60 * 8;
export const challengeTTL = 60 * 5;

export function cookieName(kind: "session" | "challenge") {
  return `${process.env.NODE_ENV === "production" ? "__Host-" : ""}portfolio_${kind}`;
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || process.env.WEBAUTHN_ORIGIN?.startsWith("https://") === true,
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
