import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/data/portfolio";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} | Portfolio`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <main className="project-detail">
      <header className="project-detail-nav">
        <Link href="/" className="logo" aria-label="포트폴리오 처음으로">GH<span>.</span></Link>
        <Link href="/#projects">← 프로젝트 목록</Link>
      </header>

      <article>
        <section className="project-detail-hero">
          <div className="project-detail-index">
            <span>{project.number}</span>
            <span>{project.category}</span>
          </div>
          <div>
            <p className="eyebrow">PROJECT CASE STUDY</p>
            <h1>{project.title}</h1>
            <p className="project-detail-lead">{project.summary}</p>
          </div>
          <dl className="project-detail-meta">
            <div><dt>TYPE</dt><dd>{project.period}</dd></div>
            <div><dt>ROLE</dt><dd>{project.role}</dd></div>
          </dl>
        </section>

        <section className="project-detail-section project-problem">
          <p className="section-label">01 / PROBLEM</p>
          <div>
            <h2>먼저 해결해야 할 문제를<br />명확하게 정의했습니다.</h2>
            <p>{project.challenge}</p>
          </div>
        </section>

        <section className="project-detail-section">
          <p className="section-label">02 / APPROACH</p>
          <div>
            <h2>판단 기준을 세우고<br />단계적으로 접근했습니다.</h2>
            <ol className="approach-list">
              {project.approach.map((item, index) => (
                <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="project-flow-section">
          <div className="project-flow-heading">
            <p className="section-label">03 / FLOW</p>
            <h2>처리 과정의 흐름</h2>
          </div>
          <ol className="project-flow" aria-label="프로젝트 처리 흐름">
            {project.flow.map((step, index) => (
              <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong></li>
            ))}
          </ol>
        </section>

        <section className="project-detail-section">
          <p className="section-label">04 / IMPLEMENTATION</p>
          <div>
            <h2>구현에서 중요하게<br />다룬 부분입니다.</h2>
            <div className="implementation-grid">
              {project.implementation.map((item, index) => (
                <article key={item.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="project-outcome-section">
          <p className="section-label">05 / OUTCOME</p>
          <h2>완성된 결과보다<br /><span>해결 과정에서 배운 것</span></h2>
          <ul>{project.outcome.map((item) => <li key={item}>{item}</li>)}</ul>
          <div className="project-stack">
            <span>TECH STACK</span>
            <div>{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        </section>

        <nav className="project-bottom-nav" aria-label="프로젝트 탐색">
          <Link href="/#projects">← 모든 프로젝트</Link>
          <Link href={`/projects/${projects[(projects.findIndex((item) => item.slug === project.slug) + 1) % projects.length].slug}`}>
            다음 프로젝트 →
          </Link>
        </nav>
      </article>
    </main>
  );
}
