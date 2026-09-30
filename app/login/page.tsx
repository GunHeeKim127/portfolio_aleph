import Link from "next/link";
import type { Metadata } from "next";
import PasskeyForm from "@/components/PasskeyForm";
import styles from "@/app/auth.module.css";

export const metadata: Metadata = { title: "소유자 로그인 | Portfolio", robots: { index: false, follow: false } };
export default function LoginPage() {
  return <main className={styles.shell}>
    <Link className={styles.back} href="/">← 포트폴리오로 돌아가기</Link>
    <section className={styles.card}>
      <p className="eyebrow">OWNER ACCESS</p>
      <h1>나만의 공간</h1>
      <p>등록한 Passkey로 비공개 페이지에 접속하세요.</p>
      <p className={styles.note}>Windows Hello 창에서 PIN을 선택할 수 있습니다. PIN과 개인키는 이 사이트에 전송되지 않습니다.</p>
      <PasskeyForm />
      <Link href="/register-passkey" className={styles.link}>최초 소유자 등록</Link>
    </section>
  </main>;
}
