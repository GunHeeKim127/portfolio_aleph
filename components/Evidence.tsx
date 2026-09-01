import { evidence } from "@/data/portfolio";

export default function Evidence() {
  return (
    <section
      className="evidence-section"
      id="evidence"
      aria-labelledby="evidence-title"
    >
      <div className="section">
        <div className="evidence-heading">
          <p className="eyebrow">03 / EVIDENCE</p>

          <h2 id="evidence-title">
            내가 한 일을
            <br />
            확인할 수 있는 근거
          </h2>

          <p className="evidence-description">
            소개한 강점이 실제 행동과 결과로 이어졌다는 것을
            확인할 수 있도록 공개 가능한 근거를 정리했습니다.
          </p>
        </div>

        <div className="evidence-list">
          {evidence.map((item) => (
            <article
              key={item.number}
              id={
                item.number === "02"
                  ? "drawing-evidence"
                  : item.number === "03"
                    ? "evidence-dashboard"
                    : "evidence-certificate"
              }
              className="evidence-item"
            >
              <div className="evidence-number">
                {item.number}
              </div>

              <div className="evidence-content">
                <p className="evidence-category">
                  {item.category}
                </p>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                {item.type === "image" && item.image && (
                  <div className="drawing-preview">
                    <img
                      src={item.image}
                      alt={item.imageAlt ?? ""}
                    />
                  </div>
                )}

                {item.type === "project" && item.tags && (
                  <div className="evidence-tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                )}

                <div className="evidence-result">
                  <span>RESULT</span>

                  <strong>
                    {item.result}
                  </strong>
                </div>

                {item.type === "project" &&
                  item.projectLink && (
                    <a
                      href={item.projectLink}
                      className="evidence-project-link"
                    >
                      프로젝트 내용 확인 →
                    </a>
                  )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}