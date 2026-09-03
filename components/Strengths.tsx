"use client";

import { useState } from "react";
import { strengths } from "@/data/portfolio";

export default function Strengths() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleStrength = (index: number) => {
    setOpenIndex((current) =>
      current === index ? null : index,
    );
  };

  return (
    <section
      id="strengths"
      className="dark-section section"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            01 / STRENGTHS
          </p>

          <h2>
            철저함으로 배우고, 집요함으로 개선하고, 용기로 도전합니다.
          </h2>
        </div>

        <p>
          체계적인 학습과 세부적인 개선, 그리고 새로운 분야에 대한
          <br />
          용감한 도전이 제 개발 철학의 핵심입니다.
        </p>
      </div>

      <div className="strength-list">
        {strengths.map((strength, index) => {
          const isOpen = openIndex === index;

          return (
            <article
              className={`strength-card ${isOpen ? "is-open" : ""
                }`}
              key={strength.number}
            >
              <button
                type="button"
                className="strength-trigger"
                aria-expanded={isOpen}
                aria-controls={`strength-detail-${index}`}
                onClick={() =>
                  toggleStrength(index)
                }
              >
                <span className="strength-number">
                  {strength.number}
                </span>

                <span className="strength-title-wrap">
                  <span className="strength-keyword">
                    {strength.keyword}
                  </span>

                  <span className="strength-title">
                    {strength.title}
                  </span>
                </span>

                <span
                  className="plus"
                  aria-hidden="true"
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div
                  className="strength-detail"
                  id={`strength-detail-${index}`}
                >
                  <div>
                    <span>상황</span>
                    <p>{strength.situation}</p>
                  </div>

                  <div>
                    <span>행동</span>
                    <p>{strength.action}</p>
                  </div>

                  <div>
                    <span>결과</span>
                    <p>{strength.result}</p>
                  </div>
                {strength.evidence && strength.evidenceLink && (
                  <div className="evidence-link">
                    <span>공개 가능한 근거</span>

                    <a href={strength.evidenceLink}>
                      {strength.evidence} →
                    </a>
                  </div>)}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}