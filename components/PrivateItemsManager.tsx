"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { PrivateItem } from "@/lib/private-items";
import styles from "@/app/auth.module.css";

type FormState = { category: string; title: string; description: string };
const emptyForm: FormState = { category: "", title: "", description: "" };

async function api<T>(method: "POST" | "PATCH" | "DELETE", body: Record<string, unknown>) {
  const response = await fetch("/api/private/items", {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "요청을 처리하지 못했습니다.");
  return result as T;
}

export default function PrivateItemsManager({ initialItems }: { initialItems: PrivateItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingID, setEditingID] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  function edit(item: PrivateItem) {
    setEditingID(item.id);
    setForm({ category: item.category, title: item.title, description: item.description });
    setMessage("선택한 자료를 편집하고 있습니다.");
  }

  function cancelEdit() {
    setEditingID(null);
    setForm(emptyForm);
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      if (editingID) {
        const { item } = await api<{ item: PrivateItem }>("PATCH", { id: editingID, ...form });
        setItems((current) => current.map((existing) => existing.id === item.id ? item : existing));
        setMessage("비공개 자료를 수정했습니다.");
      } else {
        const { item } = await api<{ item: PrivateItem }>("POST", form);
        setItems((current) => [...current, item]);
        setMessage("이 계정의 비공개 자료를 추가했습니다.");
      }
      setEditingID(null); setForm(emptyForm);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "자료를 저장하지 못했습니다.");
    } finally { setBusy(false); }
  }

  async function remove(item: PrivateItem) {
    if (!window.confirm(`“${item.title}” 자료를 삭제할까요?`)) return;
    setBusy(true); setMessage("");
    try {
      await api("DELETE", { id: item.id });
      setItems((current) => current.filter((existing) => existing.id !== item.id));
      if (editingID === item.id) cancelEdit();
      setMessage("비공개 자료를 삭제했습니다.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "자료를 삭제하지 못했습니다.");
    } finally { setBusy(false); }
  }

  return <section className="private-boundary">
    <div className="private-boundary-heading">
      <span>PASSKEY PROTECTED · ACCOUNT SCOPED</span>
      <strong>이 아래 내용은 현재 로그인한 계정의 자료만 서버에서 전송됩니다.</strong>
    </div>
    <div className="private-item-grid">
      {items.map((item, index) => <article key={item.id}>
        <span>{String(index + 1).padStart(2, "0")} · {item.category}</span>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <div className={styles.itemActions}>
          <button type="button" disabled={busy} onClick={() => edit(item)}>수정</button>
          <button type="button" disabled={busy || items.length <= 3} onClick={() => remove(item)}>삭제</button>
        </div>
      </article>)}
    </div>
    <form className={styles.itemForm} onSubmit={submit}>
      <div className={styles.itemFormHeading}>
        <div><p className="eyebrow">PRIVATE ITEM EDITOR</p><h2>{editingID ? "비공개 자료 수정" : "새 비공개 자료 추가"}</h2></div>
        {editingID && <button type="button" onClick={cancelEdit}>수정 취소</button>}
      </div>
      <label className={styles.label}>분류<input required minLength={2} maxLength={40} value={form.category} onChange={(event) => setForm({...form, category:event.target.value})} placeholder="예: PROJECT NOTES" disabled={busy} /></label>
      <label className={styles.label}>제목<input required minLength={2} maxLength={80} value={form.title} onChange={(event) => setForm({...form, title:event.target.value})} placeholder="자료 제목" disabled={busy} /></label>
      <label className={styles.label}>설명<textarea required minLength={2} maxLength={500} rows={4} value={form.description} onChange={(event) => setForm({...form, description:event.target.value})} placeholder="현재 계정에서만 볼 수 있는 설명" disabled={busy} /></label>
      <button className="secondary-button" type="submit" disabled={busy}>{busy ? "저장 중…" : editingID ? "변경사항 저장" : "비공개 자료 추가"}</button>
    </form>
    <p className={styles.status} role="status">{message}</p>
    <p className="demo-data-note">모든 항목은 기능 검증을 위해 만든 시연용 자료입니다. 과제 조건을 위해 계정마다 최소 3개를 유지합니다.</p>
  </section>;
}
