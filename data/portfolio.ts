import type { BugFix, Evidence, Project, Strength } from "@/types/portfolio";

export const strengths = [
  
  {
    number: "01",
    title: "목표를 정하고 끝까지 확인합니다",
    keyword: "SELF-DIRECTED LEARNING",
    situation:
    "웹 개발 경험을 바탕으로 IT 전반의 기본 지식을 체계적으로 정리할 필요가 있었습니다.",
    action:
    "정보처리기사 필기 시험을 목표로 과목별 핵심 개념을 정리하고 기출문제를 반복해서 풀면서 부족한 내용을 다시 학습했습니다.",
    result:
    "실제 필기 시험까지 준비를 완료했고 시험 후 가채점을 통해 결과를 직접 확인했습니다.",
    evidence: "정보처리기사 필기 시험 준비",
    evidenceLink: "#evidence-certificate",
  },
  
  {
  number: "02",
  title: "반복해서 관찰하고 완성도를 높입니다",
  keyword: "ITERATIVE IMPROVEMENT",
  situation:
    "취미로 그림을 그리면서 처음부터 완성된 결과를 만들기보다 전체적인 형태와 균형을 확인한 뒤 부족한 부분을 찾아 수정해야 하는 상황이 있었습니다.",
  action:
    "전체적인 형태를 먼저 잡은 뒤 세부적인 부분을 하나씩 확인하고, 어색하거나 부족하다고 느껴지는 부분을 반복해서 수정했습니다. 완성된 결과만 보는 것이 아니라 작업 과정에서 계속 결과를 확인하며 개선했습니다.",
  result:
    "한 번에 완성하려 하기보다 결과를 직접 확인하고 부족한 부분을 수정하는 과정을 반복하면서 하나의 그림을 완성했습니다. 이를 통해 작은 부분을 계속 개선하며 결과물의 완성도를 높이는 습관을 만들었습니다.",
  evidence: "개인 그림 작업",
  evidenceLink: "#drawing-evidence",
},

  {
  number: "03",
  title: "새로운 분야에 도전하는 것을 좋아합니다",
  keyword: "CONTINUOUS LEARNING",

  situation:
    "하나의 기술에만 머무르기보다 새로운 분야를 직접 경험하며 제가 할 수 있는 일의 범위를 넓혀왔습니다. 임베디드 개발을 시작으로 웹 개발을 경험했고, 현재는 네트워크와 인프라를 학습하며 AI·보안 분야까지 관심을 넓히고 있습니다.",

  action:
    "임베디드 과정에서는 C/C++, 센서, SPI 통신 등을 학습하고 프로젝트를 진행했습니다. 이후 React와 Next.js를 활용해 웹 서비스를 개발했고, 현재는 라우터와 스위치 등을 직접 구성하며 네트워크와 인프라를 학습하고 있습니다. 최근에는 AI와 보안 분야까지 학습 범위를 확장하고 있습니다.",

  result:
    "서로 다른 분야를 직접 경험하면서 새로운 기술을 접했을 때 필요한 개념을 스스로 찾아 학습하고 직접 실습하는 방법을 익혔습니다. 익숙한 기술에 머무르기보다 새로운 분야에 도전하며 기술의 범위를 넓혀가는 것이 저의 강점이 되었습니다.",

  // evidence:
  //   "임베디드 · 웹 개발 · 네트워크 · AI·보안 학습",
  },
];

export const evidence = [
  {
    number: "01",
    category: "CERTIFICATE / STUDY",
    title: "정보처리기사 필기 시험 준비",
    description:
      "정보처리기사 필기 시험을 목표로 과목별 핵심 개념과 기출문제를 정리하고 부족한 부분을 반복해서 학습했습니다.",
    result:
      "필기 시험에 응시하고 시험 후 가채점을 통해 합격 여부를 직접 확인했습니다.",
    type: "text",
  },
  {
    number: "02",
    category: "ARTWORK / DRAWING",
    title: "반복해서 관찰하고 완성도를 높입니다",
    description:
      "취미로 그림을 그리면서 전체적인 형태와 균형을 확인한 뒤 세부적인 부분을 반복해서 수정하며 완성도를 높였습니다.",
    type: "image",
    image: "/images/tabi_dragon.png",
    imageAlt: "개인 그림 작업 예시",
    result: "반복적인 관찰과 수정을 통해 하나의 작품을 완성했으며, 이 습관이 개발 업무에도 적용되었습니다.",
  },
  {
    number: "03",
    category: "TECH LEARNING / PRACTICE",
    title: "새로운 분야에 도전하는 것을 좋아합니다",
    description:
      "임베디드 개발을 시작으로 웹 개발, 네트워크, AI와 보안 등 다양한 분야를 직접 경험하며 기술의 범위를 넓혀왔습니다.",
    type: "project",
    tags: ["Embedded", "Web Development", "Network", "AI & Security"],
    // projectLink: "#",
    result: "서로 다른 분야를 경험하면서 새로운 기술을 빠르게 습득하고 문제를 다각도에서 바라보는 능력을 갖추었습니다.",
  },
] as const satisfies readonly Evidence[];

export const bugFixes: BugFix[] = [
  {
    number: "01",
    before: "링크에 키보드 포커스가 명확하지 않았음",
    after: "Tab 이동 시 현재 포커스 위치가 명확하게 표시되도록 수정",
  },
  {
    number: "02",
    before: "일부 화면에서 콘텐츠 폭이 viewport를 넘어감",
    after: "max-width와 overflow 구조를 수정하여 가로 넘침 제거",
  },
  {
    number: "03",
    before: "제목 단계가 화면 구조와 맞지 않았음",
    after: "h1 → h2 → h3 순서로 제목 구조를 정리",
  },
];