import type { BugFix, Project, Strength } from "@/types/portfolio";

export const strengths: Strength[] = [
{
  number: "01",
  title: "목표를 정하고 끝까지 실행합니다",
  keyword: "EXECUTION",
  situation:
    "정보처리기사 필기시험을 준비하며 여러 과목의 핵심 개념과 기출문제를 짧은 기간 안에 정리해야 했습니다.",
  action:
    "소프트웨어공학, 데이터베이스, 운영체제, 네트워크, 전자계산기 구조 등의 개념을 학습하고 기출문제를 반복해서 풀었습니다. 시험 전에는 제한 시간을 두고 실제 시험처럼 문제를 풀며 부족한 부분을 다시 확인했습니다.",
  result:
    "실제 필기시험에 응시했고, 시험 직후 가채점에서 합격 기준을 충족했습니다.",
  evidence: "정보처리기사 필기시험 · 가채점 결과",
},
{
  number: "02",
  title: "복잡한 개념을 구조화해서 이해합니다",
  keyword: "STRUCTURED LEARNING",
  situation:
    "정보처리기사와 네트워크 관련 내용을 공부하면서 비슷한 개념의 차이와 동작 방식을 구분해야 했습니다.",
  action:
    "OSI 7계층, TCP/UDP, SNMP, VPN, SPI 등의 개념을 각각의 역할과 동작 방식을 기준으로 비교하고, 헷갈리는 내용을 다시 찾아 정리했습니다.",
  result:
    "단순히 용어를 암기하는 것보다 각 개념의 역할과 관계를 비교하면서 이해하는 학습 방식을 만들었습니다.",
  evidence: "네트워크 학습 · 개념 비교 및 정리",
},
{
  number: "03",
  title: "결과를 직접 확인하고 개선합니다",
  keyword: "ITERATION",
  situation:
    "React, Next.js, TypeScript로 포트폴리오를 제작하면서 코드뿐 아니라 실제 사용 화면의 완성도도 확인해야 했습니다.",
  action:
    "브라우저에서 화면을 직접 확인하고 헤더 구성, Section 이동, 레이아웃 등의 문제를 발견할 때마다 코드를 수정한 뒤 다시 실행해 결과를 확인했습니다.",
  result:
    "코드를 작성하는 것에서 끝내지 않고 실제 화면을 기준으로 문제를 발견하고 수정하는 과정을 반복했습니다.",
  evidence: "React · Next.js · TypeScript 포트폴리오",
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