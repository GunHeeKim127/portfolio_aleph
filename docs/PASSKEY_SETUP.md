# Passkey + Supabase 설정

기존 `/` 포트폴리오는 변경하지 않았습니다. `/login`, `/register-passkey`, `/private`가 추가됩니다.

## 1. 실행 환경

- Node.js **22.13 이상**을 사용하세요. `.nvmrc`는 22를 지정합니다. 기존 시스템 Node 20.9는 최신 Supabase 및 개발 도구의 요구 버전을 충족하지 않습니다.
- 프로젝트에서 `npm ci`를 실행하세요.
- `@simplewebauthn/server`와 `@simplewebauthn/browser` 13.x를 사용합니다.

## 2. Supabase

Supabase SQL Editor에서 아래 파일을 번호 순서대로 **한 번씩** 실행하세요. 두 번째 파일은 기존 단일 소유자 데이터를 보존하면서 다중 계정·복수 Passkey 구조로 변경하고, 세 번째 파일은 계정별 비공개 자료의 서버 전용 생성·수정·삭제 권한을 추가합니다.

1. `supabase/migrations/202609290001_portfolio_passkeys.sql`
2. `supabase/migrations/202609300002_multi_account_passkeys.sql`
3. `supabase/migrations/202609300003_private_items_crud.sql`

- `portfolio_auth_accounts`: 최대 두 개의 시연 계정과 WebAuthn user handle
- `portfolio_passkey_credentials`: 계정별 여러 credential의 이름, ID, 공개키(base64url), counter, transports, 생성/사용 시각
- `portfolio_private_items`: 계정별로 분리된 시연용 비공개 자료 3개
- `portfolio_auth_challenges`: 브라우저에 묶인 5분짜리 challenge. 쿠키 토큰은 해시로만 저장하고 검증 시 원자적으로 삭제합니다.
- `portfolio_auth_sessions`: 8시간짜리 세션 토큰의 SHA-256 해시. 로그아웃하면 DB에서도 제거합니다.
- `portfolio_auth_rate_buckets`: 다중 서버에서 공유하는 요청 제한

모든 테이블에 RLS를 적용하고 PUBLIC/anon/authenticated의 권한을 제거합니다. 클라이언트용 정책은 만들지 않습니다. 서버의 service_role에 필요한 권한만 부여하고 최초 등록 RPC는 서버만 실행할 수 있습니다. RPC는 고정된 빈 search_path를 사용합니다. Supabase의 Data API에서 public 스키마가 노출되어 있어야 서버 SDK가 접근할 수 있지만, 브라우저 역할에는 읽기/쓰기/함수 실행 권한이 없습니다.

**PIN 및 Passkey 개인키는 서버, 로그, Supabase에 저장하지 않습니다.** 실제 키 생성·서명은 Windows/인증기가 담당합니다. 공개키 이외에 challenge와 세션 해시 등 인증 운영 데이터는 DB에 저장합니다.

## 3. 환경변수

`.env.example`을 `.env.local`로 복사하고 다음 값을 설정하세요. `.env.local`은 Git에서 제외됩니다.

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SECRET_KEY=서버용_Secret_Key
WEBAUTHN_RP_NAME=GH Portfolio
WEBAUTHN_RP_ID=localhost
WEBAUTHN_ORIGIN=http://localhost:3000
PASSKEY_BOOTSTRAP_TOKEN=명령으로_생성한_43자_랜덤_등록코드
PASSKEY_BOOTSTRAP_EXPIRES_AT=생성_시점부터_1시간_뒤의_ISO_UTC_시각
```

Supabase 프로젝트 설정의 Secret Key를 사용하세요. 어떤 변수에도 `NEXT_PUBLIC_` 접두사를 붙이지 마세요. 서버 모듈은 `server-only`로 보호되어 클라이언트 컴포넌트에 import하면 빌드가 실패합니다. 이 구현은 Supabase Auth 로그인이나 클라이언트 publishable key를 사용하지 않습니다.

등록 코드와 1시간 후 만료 시각은 프로젝트 터미널에서 다음 명령으로 생성합니다.

```sh
npm run auth:bootstrap
```

출력된 두 줄을 `.env.local`에 넣고 서버를 재시작하세요. 생성 시점부터 1시간 동안만 등록 API가 열립니다. 실제 코드를 Git, URL, 채팅, 스크린샷에 남기지 마세요. 등록 코드가 비어 있거나 만료되면 등록 API가 닫힙니다. 세션은 무작위 토큰+DB 해시 방식이므로 별도의 서명용 `AUTH_SESSION_SECRET`은 필요하지 않습니다.

## 4. 두 계정과 복구용 Passkey 등록

1. Windows 설정 → 계정 → 로그인 옵션에서 Windows Hello PIN을 설정합니다.
2. 프로젝트 터미널에서 `npm run auth:bootstrap`을 실행하고 출력 두 줄을 `.env.local`에 넣은 다음 개발 서버를 재시작합니다.
3. `npm run dev` 후 최신 Edge/Chrome에서 `http://localhost:3000/register-passkey`를 엽니다. `127.0.0.1`과 혼용하지 마세요.
4. 계정 이름과 사람이 알아볼 수 있는 Passkey 이름을 입력하고 **등록 코드**에는 `PASSKEY_BOOTSTRAP_TOKEN` 값을 붙여 넣습니다. 이것은 Windows PIN이 아닙니다.
5. **이 기기에 Passkey 등록**을 누르면 Windows Hello 창이 열립니다. 이 창에서 Windows PIN을 입력하면 Windows가 이 사이트용 Passkey를 새로 생성합니다.
6. 등록이 성공하면 서버는 공개키만 Supabase에 저장하고 `/private`로 이동합니다.
7. 과제 검증용 두 번째 계정이 필요하면 로그아웃한 뒤 같은 1시간 등록 코드가 유효한 동안 두 번째 계정을 등록합니다. 최대 두 계정만 허용됩니다.
8. 각 계정으로 로그인한 뒤 `/private`의 **두 번째 Passkey 등록**에서 복구용 키를 추가합니다. 기존 credential은 WebAuthn `excludeCredentials`로 제외됩니다.
9. 계정 두 개와 필요한 Passkey 등록이 끝나면 `PASSKEY_BOOTSTRAP_TOKEN`과 `PASSKEY_BOOTSTRAP_EXPIRES_AT`을 제거하고 서버를 재시작/재배포하세요.
10. `/login`은 사용자 이름 없이 인증기가 선택한 discoverable credential의 ID와 user handle로 계정을 찾습니다.

신규 계정·첫 credential·비공개 항목 3개는 한 DB 트랜잭션으로 저장됩니다. 한 계정에는 여러 Passkey를 둘 수 있고 이름과 등록일을 목록에서 확인할 수 있습니다. 계정이 Passkey 없이 잠기는 일을 막기 위해 마지막 Passkey 삭제는 409로 거절합니다. 삭제한 credential은 서버 공개키가 없어 더 이상 로그인에 사용할 수 없습니다.

WebAuthn은 `platform` 인증기와 `userVerification: required`를 요청합니다. 사이트는 PIN과 생체 인증을 구분하거나 PIN만 강제할 수 없습니다. 어떤 인증 창을 표시하고 어디에 Passkey를 저장하는지는 OS/브라우저/인증기 설정이 결정합니다. 이 코드는 Windows 장치임을 원격 증명하는 attestation 정책을 적용하지 않습니다. Windows Hello PIN은 Windows 창에만 입력하세요.

## 5. 배포

HTTPS 고정 도메인을 먼저 정하고 아래와 같이 변경합니다(끝에 `/` 제외).

```dotenv
WEBAUTHN_RP_ID=portfolio.example.com
WEBAUTHN_ORIGIN=https://portfolio.example.com
```

RP ID는 origin의 호스트와 정확히 같아야 합니다. Host/X-Forwarded-Host 헤더에서 도메인을 추측하지 않습니다. preview URL, www 유무, 포트 변경은 별도 origin입니다. localhost에서 만든 Passkey는 다른 도메인에 사용할 수 없습니다. **개발과 운영 Supabase 프로젝트를 분리**하고 각각 최초 등록하세요. 기존 운영 credential을 남긴 채 RP ID만 바꾸면 로그인할 수 없습니다.

운영 쿠키는 `__Host-` 이름, Secure, HttpOnly, SameSite=Strict, Path=/를 사용합니다. 개발용 HTTP localhost에서만 Secure를 생략합니다. Origin 검사로 외부 사이트 POST를 차단하고 요청 본문은 32KiB로 제한합니다. challenge 재사용/만료/타입 혼용을 차단하고 공개키 서명, RP ID, origin, 사용자 확인, counter를 검증합니다.

등록 endpoint는 각각 분당 10회, 로그인 endpoint는 각각 분당 60회로 DB에서 제한합니다. 이것은 단일 소유자 사이트용 **전역 제한**이므로 공격자가 예산을 소진하면 소유자도 잠시 기다릴 수 있습니다. 공개 배포 시 호스팅/WAF에서 신뢰할 수 있는 실제 IP 기반 제한을 함께 적용하세요. 임의 X-Forwarded-For를 신뢰하지 않습니다. 만료된 challenge/세션은 이후 인증 요청 시 정리됩니다.

## 6. 보호되는 데이터 추가

`app/private/page.tsx`는 데이터를 읽기 전에 `requireOwner()`로 세션 계정을 확인하고 그 계정 ID로만 `portfolio_private_items`를 조회합니다. `/api/private/items`의 GET·POST·PATCH·DELETE도 요청자가 보낸 account ID를 사용하지 않고 서버 세션의 계정 ID만 사용합니다. 수정·삭제는 `id`와 세션 계정을 함께 조건으로 검사하므로 다른 계정의 항목은 변경할 수 없습니다. `/api/private/accounts/[accountId]/items`는 세션 계정과 경로 계정이 다르면 403을 반환합니다. 과제 기준을 유지하기 위해 각 계정의 마지막 3개 자료는 삭제할 수 없습니다.

## 7. 검증

```sh
npm run typecheck
npm test
npm run lint
npm run build
```

테스트는 실제 ES256 서명 생성과 SimpleWebAuthn 검증, 잘못된 origin/RP/challenge/UV/서명/counter 거부, challenge 재사용, 세션 폐기, 등록 코드 만료를 검사합니다. PGlite에서 두 마이그레이션을 실행해 역할별 권한, 두 계정과 각 3개 자료 격리, 복수 이름 Passkey, 개별 삭제, 마지막 키 삭제 차단, 원자적 challenge 소비, DB 요청 제한을 검증합니다.

실제 Supabase 설정 후 반드시 확인:

- 로그인 전 `/private` 및 새로고침은 `/login`으로 이동
- 등록 코드 오류/만료 및 세 번째 계정 등록은 차단
- Windows Hello PIN으로 등록 및 로그인 성공
- 인증 취소, 만료 후 재시도 가능
- 로그아웃 후 이전 쿠키를 복원해도 접근 불가
- 브라우저 Network/배포된 JS에 Supabase secret과 등록 코드 환경변수 미포함
- 계정 A로 B 경로, 계정 B로 A 경로를 요청하면 각각 403
- accountId 쿼리를 조작해도 `/api/private/items`는 세션 계정 자료만 반환
- Passkey 두 개를 등록하고 하나를 삭제한 뒤 남은 키 로그인 성공, 삭제 키 로그인 실패
- anon/authenticated 역할로 인증·비공개 테이블 및 RPC에 직접 접근 불가

## 8. 기기를 잃어버렸을 때

각 계정에 Passkey를 두 개 이상 등록해 두세요. 하나를 잃으면 남은 키로 로그인해 분실한 credential을 삭제하고 새 키를 추가합니다. 마지막 Passkey 삭제는 409로 차단되며 화면에도 이유가 표시됩니다. 모든 기기를 동시에 잃으면 공개 복구 경로는 없고 Supabase 관리자 개입이 필요합니다. 이메일·비밀번호 우회 로그인을 의도적으로 제공하지 않습니다.

참고: [SimpleWebAuthn](https://simplewebauthn.dev/docs/packages/server), [Supabase API 보안](https://supabase.com/docs/guides/api/securing-your-api).
