import Link from "next/link";
import { projects } from "@/data/portfolio";

export default function Projects() {
  return (
    <section className="projects-section" id="projects" aria-labelledby="projects-title">
      <div className="projects-heading">
        <div>
          <p className="eyebrow">03 / SELECTED PROJECTS</p>
          <h2 id="projects-title">문제를 구조로 풀어낸<br />프로젝트</h2>
        </div>
        <p className="projects-intro">
          결과 화면만 보여주기보다 어떤 문제를 발견했고,<br />
          어떤 기준으로 구현했는지 함께 정리했습니다.
        </p>
      </div>

      <div className="projects-list">
        {projects.map((project) => (
          <Link
            key={project.slug}
            href={`/projects/${project.slug}`}
            className="project-link"
            aria-label={`${project.title} 프로젝트 상세 보기`}
          >
            <article className="project-item">
              <span className="project-number">{project.number}</span>
              <div className="project-content">
                <p className="project-meta">{project.category} · {project.period}</p>
                <h3>{project.title}</h3>
                <p className="project-description">{project.summary}</p>
                <div className="project-result">
                  <span>OUTCOME</span>
                  <p>{project.result}</p>
                </div>
                <div className="tag-list" aria-label="사용 기술">
                  {project.stack.map((technology) => <span key={technology}>{technology}</span>)}
                </div>
                <span className="project-more" aria-hidden="true">자세히 보기 <b>↗</b></span>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </section>
  );
}
