"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startRegistration } from "@simplewebauthn/browser";
import type { PublicKeyCredentialCreationOptionsJSON } from "@simplewebauthn/browser";
import styles from "@/app/auth.module.css";

type Credential = { credential_id: string; name: string; created_at: string; last_used_at: string | null };

async function api<T>(path: string, method: "POST" | "DELETE", body: unknown): Promise<T> {
  const response = await fetch(path, { method, headers: { "Content-Type": "application/json" }, credentials: "same-origin", cache: "no-store", body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "요청을 처리하지 못했습니다.");
  return result as T;
}

export default function PasskeyManager({ credentials }: { credentials: Credential[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function add() {
    setBusy(true); setMessage("");
    try {
      const options = await api<PublicKeyCredentialCreationOptionsJSON>("/api/auth/passkeys/options", "POST", { credentialName: name });
      const response = await startRegistration({ optionsJSON: options });
      await api("/api/auth/passkeys/verify", "POST", { response });
      setName("");
      setMessage("새 Passkey가 등록되었습니다. 목록을 갱신했습니다.");
      router.refresh();
      setBusy(false);
    } catch (error) {
      const eventName = error instanceof Error ? error.name : "";
      setMessage(eventName === "NotAllowedError" || eventName === "AbortError" ? "Passkey 추가가 취소되었습니다. 저장된 credential은 없습니다." : error instanceof Error ? error.message : "Passkey를 추가하지 못했습니다.");
      setBusy(false);
    }
  }

  async function remove(credentialID: string) {
    setBusy(true); setMessage("");
    try {
      const credential = credentials.find((item) => item.credential_id === credentialID);
      await api("/api/auth/passkeys", "DELETE", { credentialID });
      setMessage(`${credential?.name ?? "선택한 Passkey"} 삭제가 완료되었습니다. 남은 Passkey로 계속 로그인할 수 있습니다.`);
      router.refresh();
      setBusy(false);
    }
    catch (error) { setMessage(error instanceof Error ? error.message : "Passkey를 삭제하지 못했습니다."); setBusy(false); }
  }

  return <section className={styles.manager}>
    <div>
      <p className="eyebrow">RECOVERY PASSKEYS</p>
      <h2>등록된 Passkey</h2>
      <p className={styles.note}>Passkey를 두 개 이상 등록하면 기기 하나를 잃어도 남은 키로 로그인할 수 있습니다. 계정 잠금을 막기 위해 마지막 키는 삭제할 수 없습니다.</p>
    </div>
    <ul className={styles.credentialList}>
      {credentials.map((credential) => <li key={credential.credential_id}>
        <div><strong>{credential.name}</strong><span>등록 {new Date(credential.created_at).toLocaleDateString("ko-KR")}</span></div>
        <button type="button" disabled={busy || credentials.length === 1} onClick={() => remove(credential.credential_id)}>삭제</button>
      </li>)}
    </ul>
    <div className={styles.addCredential}>
      <label className={styles.label}>새 Passkey 이름<input value={name} minLength={2} maxLength={40} onChange={(event) => setName(event.target.value)} placeholder="예: 노트북 Windows Hello" disabled={busy} /></label>
      <button className="secondary-button" type="button" disabled={busy || name.trim().length < 2} onClick={add}>두 번째 Passkey 등록</button>
    </div>
    <p className={styles.status} role="status">{message}</p>
  </section>;
}
