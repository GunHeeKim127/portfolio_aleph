import Link from "next/link";
import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth/session";
import LogoutButton from "@/components/LogoutButton";
import PasskeyManager from "@/components/PasskeyManager";
import styles from "@/app/auth.module.css";
import { getPrivateItems } from "@/lib/private-items";
import { authDB, databaseError } from "@/lib/auth/database";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "비공개 공간 | Portfolio", robots: { index: false, follow: false } };
export default async function PrivatePage() {
  // Check authorization here, before reading any private data (not just in a layout).
  const account = await requireOwner();
  const privateItems = await getPrivateItems(account.id);
  const { data: credentials, error } = await authDB().from("portfolio_passkey_credentials")
    .select("credential_id, name, created_at, last_used_at").eq("account_id", account.id).order("created_at");
  databaseError(error);
  return <main className={styles.shell}>
    <Link href="/" className={styles.back}>← 포트폴리오로 돌아가기</Link>
    <section className={styles.card}>
      <p className="eyebrow">PRIVATE SPACE</p>
      <h1>{account.display_name}님, 환영합니다.</h1>
      <p>Passkey로 인증된 소유자만 접근할 수 있는 공간입니다.</p>
      <p className={styles.note}>세션은 로그인 후 8시간 동안 유지됩니다. 공용 기기에서는 사용 후 로그아웃하세요.</p>
      <div className="private-boundary">
        <div className="private-boundary-heading">
          <span>PASSKEY PROTECTED</span>
          <strong>이 아래 내용은 서버 인증 후에만 전송됩니다.</strong>
        </div>
        <div className="private-item-grid">
          {privateItems.map((item, index) => (
            <article key={item.id}>
              <span>{String(index + 1).padStart(2, "0")} · {item.category}</span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <p className="demo-data-note">모든 항목은 기능 검증을 위해 만든 시연용 자료이며 실제 개인정보가 아닙니다.</p>
      </div>
      <PasskeyManager credentials={credentials ?? []} />
      <LogoutButton />
    </section>
  </main>;
}
