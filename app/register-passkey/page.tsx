import Link from "next/link";
import type { Metadata } from "next";
import PasskeyForm from "@/components/PasskeyForm";
import styles from "@/app/auth.module.css";

export const metadata: Metadata = { title: "최초 Passkey 등록 | Portfolio", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function RegisterPage() {
  return <main className={styles.shell}>
    <Link href="/" className={styles.back}>← 포트폴리오로 돌아가기</Link>
    <section className={styles.card}>
      <p className="eyebrow">INITIAL SETUP</p>
      <h1>시연 계정 Passkey 등록</h1>
      <p>서버에서 생성한 1시간짜리 등록 코드로 최대 두 개의 시연 계정을 등록할 수 있습니다.</p>
      <p className={styles.note}>Windows 설정에서 Hello PIN을 설정한 후 진행하세요. 인증 창에서 이 Windows 기기에 저장하고 PIN을 선택하세요. 표시되는 인증 수단은 Windows와 브라우저 설정에 따라 달라집니다.</p>
      <PasskeyForm register />
      <Link href="/login" className={styles.link}>등록한 계정으로 로그인</Link>
    </section>
  </main>;
}
