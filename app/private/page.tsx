import Link from "next/link";
import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth/session";
import LogoutButton from "@/components/LogoutButton";
import PasskeyManager from "@/components/PasskeyManager";
import PrivateItemsManager from "@/components/PrivateItemsManager";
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
      <PrivateItemsManager initialItems={privateItems} />
      <PasskeyManager credentials={credentials ?? []} />
      <LogoutButton />
    </section>
  </main>;
}
