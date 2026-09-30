"use client";

import { useState, type FormEvent } from "react";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import type { PublicKeyCredentialCreationOptionsJSON, PublicKeyCredentialRequestOptionsJSON } from "@simplewebauthn/browser";
import styles from "@/app/auth.module.css";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`/api/auth/${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    credentials: "same-origin", cache: "no-store", body: JSON.stringify(body),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "요청을 처리하지 못했습니다.");
  return result as T;
}

export default function PasskeyForm({ register = false }: { register?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [bootstrapToken, setBootstrapToken] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [credentialName, setCredentialName] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      if (!window.isSecureContext || !window.PublicKeyCredential) {
        throw new Error("HTTPS 또는 localhost에서 최신 Edge/Chrome으로 접속해 주세요.");
      }
      if (register) {
        if (!(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())) {
          throw new Error("기기 인증을 사용할 수 없습니다. Windows 설정에서 Hello PIN을 먼저 설정해 주세요.");
        }
        const options = await post<PublicKeyCredentialCreationOptionsJSON>("register/options", { bootstrapToken, displayName, credentialName });
        setBootstrapToken("");
        const response = await startRegistration({ optionsJSON: options });
        await post("register/verify", { response });
      } else {
        const options = await post<PublicKeyCredentialRequestOptionsJSON>("login/options", {});
        const response = await startAuthentication({ optionsJSON: options });
        await post("login/verify", { response });
      }
      // A full navigation discards any previously cached unauthenticated page state.
      window.location.replace("/private");
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      setMessage(name === "NotAllowedError" || name === "AbortError"
        ? "인증이 취소되었거나 시간이 초과되었습니다. 다시 시도해 주세요."
        : error instanceof Error ? error.message : "인증에 실패했습니다.");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className={styles.form}>
      {register && <label className={styles.label} htmlFor="display-name">계정 이름
        <input id="display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required minLength={2} maxLength={40} placeholder="예: 시연 계정 A" disabled={busy} />
      </label>}
      {register && <label className={styles.label} htmlFor="credential-name">Passkey 이름
        <input id="credential-name" value={credentialName} onChange={(event) => setCredentialName(event.target.value)} required minLength={2} maxLength={40} placeholder="예: 데스크톱 Windows Hello" disabled={busy} />
      </label>}
      {register && <label className={styles.label} htmlFor="bootstrap-token">
        최초 등록 코드
        <input id="bootstrap-token" type="password" value={bootstrapToken}
          onChange={(event) => setBootstrapToken(event.target.value)} required minLength={43} maxLength={256}
          autoComplete="off" spellCheck={false} disabled={busy} aria-describedby="registration-help" />
      </label>}
      {register && <p id="registration-help" className={styles.note}>서버에서 발급한 등록 코드를 입력하세요. Windows PIN이나 계정 비밀번호를 입력하는 칸이 아닙니다.</p>}
      <button className="primary-button" type="submit" disabled={busy}>
        {busy ? "기기 인증을 진행해 주세요…" : register ? "이 기기에 Passkey 등록" : "Passkey로 로그인"}
      </button>
      <p className={styles.status} role="status" aria-live="polite">{message}</p>
    </form>
  );
}
