import type { BugFix, Project, Strength } from "@/types/portfolio";

export const strengths = [
  {
    number: "01",
    title: "복잡한 정보를 구조화합니다",
    keyword: "INFORMATION ARCHITECTURE",
    situation:
      "관리자 시스템에서 많은 업무 정보와 상태를 한 화면에서 확인해야 하는 상황이 있었습니다.",
    action:
      "사용자가 실제로 확인해야 하는 정보를 우선순위에 따라 나누고, 재사용 가능한 UI와 상태 관리 구조를 설계했습니다.",
    result:
      "필요한 정보를 빠르게 파악할 수 있도록 화면 구조를 단순화하고 반복되는 UI를 컴포넌트화했습니다.",
    evidence: "관리자 시스템 · 대시보드",
    evidenceLink: "#evidence-dashboard",
  },

  {
    number: "02",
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
    number: "03",
    title: "작은 차이를 관찰하고 반복해서 다듬습니다",
    keyword: "OBSERVATION & ITERATION",
    situation:
      "취미로 그림을 그리면서 원하는 형태와 실제 결과 사이의 차이를 줄여야 하는 상황이 있었습니다.",
    action:
      "전체 형태를 먼저 잡은 뒤 세부적인 비율과 선을 비교하면서 부족한 부분을 반복해서 수정했습니다.",
    result:
      "관찰하고 수정하는 과정을 반복하면서 하나의 결과물을 완성하는 습관을 만들었습니다.",
    evidence: "개인 그림 작업",
    evidenceLink: "#drawing-evidence",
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
    category: "HOBBY / DRAWING",
    title: "개인 그림 작업",
    description:
      "취미로 그림을 그리면서 전체적인 형태를 먼저 잡고 세부적인 부분을 반복해서 수정하며 완성도를 높였습니다.",
    result:
      "관찰하고 수정하는 과정을 반복하면서 하나의 결과물을 완성했습니다.",
    type: "image",
    image: "/images/tabi_dragon.png",
    imageAlt: "직접 그린 그림",
  },

  {
    number: "03",
    category: "PROJECT / DASHBOARD",
    title: "개인회생 개시결정 대시보드",
    description:
      "관리자가 주요 업무 데이터를 빠르게 확인할 수 있도록 차트와 지표 중심의 관리자 화면을 구현했습니다.",
    result:
      "주요 정보를 한 화면에서 확인할 수 있도록 구성하고 반복되는 UI를 컴포넌트화했습니다.",
    type: "project",
    projectLink: "#projects",
    tags: ["React", "ECharts", "Highcharts", "REST API"],
  },
];

export const projects: Project[] = [
  {
    number: "01",
    period: "2023.04 — 2023.12",
    title: "개인회생 개시결정 대시보드",
    description:
      "관리자가 개인회생 관련 주요 데이터를 빠르게 확인할 수 있도록 차트와 지표 중심의 대시보드를 구현했습니다.",
    stack: ["React", "ECharts", "Highcharts"],
    result: "업무 보고 준비 과정에서 반복적으로 발생하던 작업을 줄이는 데 기여",
  },
  {
    number: "02",
    period: "2023.12 — 2024.06",
    title: "광고문의 현황 페이지",
    description:
      "광고를 통해 유입되는 문의 데이터를 확인하고 관리할 수 있는 관리자 화면을 구축했습니다.",
    stack: ["React", "Recoil", "REST API"],
    result: "문의 상태와 유입 정보를 한 화면에서 확인할 수 있도록 구성",
  },
  {
    number: "03",
    period: "2024.06 — 2024.12",
    title: "문의유입 총괄 페이지",
    description:
      "문의 유입 데이터를 관리하고 필요한 데이터를 엑셀로 내려받을 수 있는 기능을 구현했습니다.",
    stack: ["React", "TypeScript", "ExcelJS"],
    result: "반복적인 데이터 정리 및 다운로드 업무를 화면에서 처리",
  },
  {
    number: "04",
    period: "2024.11 — 2024.12",
    title: "콘텐츠 관리자 페이지",
    description:
      "개발자가 아닌 사용자도 콘텐츠를 직접 관리할 수 있도록 CMS 형태의 관리자 페이지를 구현했습니다.",
    stack: ["React", "Editor.js", "TypeScript"],
    result: "콘텐츠 작성 및 수정 과정을 관리자 화면에서 직접 처리",
  },
];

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