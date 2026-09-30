import Link from "next/link";
import type { Metadata } from "next";
import { requirementCards } from "@/data/requirements";

export const metadata: Metadata = { title: "Passkey 구현 기준 | Portfolio", description: "Passkey 구현과 검증 기준" };

export default function RequirementsPage() {
  return <main className="requirements-page">
    <header className="project-detail-nav"><Link href="/" className="logo">GH<span>.</span></Link><Link href="/">← 소개 페이지</Link></header>
    <section className="requirements-hero"><p className="eyebrow">PASSKEY BUILD CHECKLIST</p><h1>잠그는 것부터<br />다시 여는 방법까지.</h1><p>무엇을 구현하고 어떤 요청으로 확인할지 다섯 단계로 공개합니다.</p></section>
    <section className="requirements-grid" aria-label="Passkey 구현 기준">
      {requirementCards.map((card) => <article key={card.number} className="requirement-card"><span>{card.number}</span><h2>{card.title}</h2><p>{card.description}</p><ul>{card.criteria.map((item) => <li key={item}>{item}</li>)}</ul></article>)}
    </section>
    <aside className="requirements-note"><strong>시연 자료 안내</strong><p>비공개 항목은 기능 검증을 위해 만든 예시이며 실제 개인정보를 포함하지 않습니다.</p></aside>
  </main>;
}
