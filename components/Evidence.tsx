import { projects } from "@/data/portfolio";

export default function Projects() {
  return (
    <section
      className="projects-section"
      id="projects"
    >
      <div className="section">
        <div className="projects-heading">
          <div>
            <p className="eyebrow">
              02 / PROJECTS
            </p>

            <h2>
              실제로 만들고
              <br />
              운영한 프로젝트입니다.
            </h2>
          </div>

          <p className="projects-intro">
            관리자 시스템과 데이터 시각화,
            <br />
            콘텐츠 관리 기능 등을 중심으로
            <br />
            실제 업무에 필요한 화면을 개발했습니다.
          </p>
        </div>

        <div className="projects-list">
          {projects.map((project) => (
            <article
              className="project-item"
              key={project.number}
            >
              <div className="project-number">
                {project.number}
              </div>

              <div className="project-content">
                <div className="project-meta">
                  <span>{project.period}</span>
                </div>

                <h3>
                  {project.title}
                </h3>

                <p className="project-description">
                  {project.description}
                </p>

                <div className="project-result">
                  <span>RESULT</span>
                  <p>{project.result}</p>
                </div>

                <div className="tag-list">
                  {project.stack.map((tech) => (
                    <span key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}