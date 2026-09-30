"use client";
import { evidence } from "@/data/portfolio";
import Image from "next/image";
import { useState } from "react";

export default function Evidence() {
    const [failedImages, setFailedImages] = useState<Set<string>>(
    new Set(),
  );

  const handleImageError = (imagePath: string) => {
    setFailedImages((current) => {
      const next = new Set(current);
      next.add(imagePath);
      return next;
    });
  };
  
  return (
    <section
      className="evidence-section"
      id="evidence"
      aria-labelledby="evidence-title"
    >
      <div className="section">
        <div className="evidence-heading">
          <p className="eyebrow">02 / EVIDENCE</p>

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

                {item.type === "image" &&
                  (failedImages.has(item.image) ? (
                    <div
                      className="drawing-preview-fallback"
                      role="img"
                      aria-label={`${item.title} 이미지를 불러오지 못했습니다.`}
                    >
                      이미지를 불러오지 못했습니다.
                    </div>
                  ) : (
                    <div className="drawing-preview">
                      <Image
                        src={item.image}
                        alt={item.imageAlt ?? ""}
                        width={750}
                        height={1000}
                        sizes="(max-width: 760px) calc(100vw - 80px), 620px"
                        onError={() => handleImageError(item.image)}
                      />
                    </div>
                  ))}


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

                {/* {item.type === "project" &&
                  item.projectLink && (
                    <a
                      href={item.projectLink}
                      className="evidence-project-link"
                    >
      
                    </a>
                  )} */}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
