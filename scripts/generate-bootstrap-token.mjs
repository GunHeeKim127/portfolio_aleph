import { randomBytes } from "node:crypto";

const oneHour = 60 * 60 * 1000;
const token = randomBytes(32).toString("base64url");
const expiresAt = new Date(Date.now() + oneHour).toISOString();

console.log(`PASSKEY_BOOTSTRAP_TOKEN=${token}`);
console.log(`PASSKEY_BOOTSTRAP_EXPIRES_AT=${expiresAt}`);
console.error("위 두 줄을 .env.local에 넣고 서버를 다시 시작하세요. 이 값은 지금부터 1시간 동안만 최초 등록을 엽니다.");
