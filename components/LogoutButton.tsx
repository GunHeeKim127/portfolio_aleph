"use client";
import { useState } from "react";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      if (!response.ok) throw new Error();
      window.location.replace("/login");
    } catch {
      setError("로그아웃하지 못했습니다. 다시 시도해 주세요.");
      setBusy(false);
    }
  }
  return <div>
    <button className="primary-button" disabled={busy} onClick={logout}>{busy ? "로그아웃 중…" : "로그아웃"}</button>
    <p role="status">{error}</p>
  </div>;
}
