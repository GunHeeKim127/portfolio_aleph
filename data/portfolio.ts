import type { BugFix, Evidence, Project } from "@/types/portfolio";

export const projects = [
  {
    slug: "rehabilitation-dashboard",
    number: "01",
    category: "DATA DASHBOARD",
    period: "WEB APPLICATION",
    title: "개인회생 개시결정 대시보드",
    summary: "흩어진 업무 데이터를 빠르게 읽을 수 있는 화면으로 정리한 관리자 대시보드",
    description:
      "실제 업무 데이터를 기반으로 핵심 지표와 진행 상태를 한 화면에 배치하고, 관리자가 필요한 정보를 빠르게 확인할 수 있도록 정보의 우선순위를 다시 설계했습니다.",
    stack: ["React", "TypeScript", "ECharts", "Highcharts", "REST API"],
    result: "데이터의 의미와 업무 흐름을 기준으로 화면 구조를 정리한 프로젝트입니다.",
    role: "프론트엔드 화면 설계 및 데이터 시각화",
    challenge:
      "많은 수치와 상태를 그대로 나열하면 사용자가 중요한 변화를 찾기 어렵습니다. 서로 다른 성격의 데이터를 비교하면서도 현재 상황을 빠르게 이해할 수 있는 구조가 필요했습니다.",
    approach: [
      "업무에서 먼저 확인해야 하는 지표를 기준으로 정보의 우선순위를 정했습니다.",
      "요약 수치, 추세, 세부 상태를 단계적으로 읽을 수 있도록 화면을 나눴습니다.",
      "데이터가 없거나 API 응답이 늦는 상황도 화면 상태로 구분해 처리했습니다.",
    ],
    implementation: [
      {
        title: "데이터 변환 계층",
        description: "API 응답을 차트와 요약 카드가 공통으로 사용할 수 있는 형태로 변환해 화면 로직의 중복을 줄였습니다.",
      },
      {
        title: "시각적 우선순위",
        description: "핵심 수치는 크게, 보조 정보는 낮은 대비로 배치해 시선이 자연스럽게 중요한 정보부터 이동하도록 구성했습니다.",
      },
      {
        title: "상태 중심 UI",
        description: "로딩, 빈 데이터, 오류, 정상 상태를 각각 분리해 데이터 상태가 사용자에게 명확히 전달되도록 설계했습니다.",
      },
    ],
    flow: ["REST API 응답", "데이터 정규화", "지표 계산", "차트·요약 카드 렌더링"],
    outcome: [
      "복잡한 업무 데이터를 한 화면에서 단계적으로 읽을 수 있는 구조를 만들었습니다.",
      "차트 자체보다 사용자가 판단해야 할 정보와 순서를 먼저 설계하는 경험을 쌓았습니다.",
    ],
  },
  {
    slug: "secure-passkey-portfolio",
    number: "02",
    category: "SECURE WEB AUTH",
    period: "NEXT.JS APPLICATION",
    title: "Passkey 기반 보안 포트폴리오",
    summary: "공개 포트폴리오와 소유자 전용 공간을 안전하게 분리한 WebAuthn 인증 시스템",
    description:
      "Windows Hello와 WebAuthn을 사용해 비밀번호 없이 소유자를 확인하고, Supabase에는 공개키와 검증 정보만 저장하는 인증 흐름을 구현했습니다.",
    stack: ["Next.js", "TypeScript", "WebAuthn", "Supabase", "PostgreSQL"],
    result: "등록, 로그인, 세션, 로그아웃과 보호 페이지까지 연결된 인증 흐름을 완성했습니다.",
    role: "인증 구조 설계, 서버 구현, 보안 검증 및 UI 구성",
    challenge:
      "공개 페이지는 누구나 볼 수 있어야 하지만 비공개 공간은 소유자만 접근해야 했습니다. PIN이나 개인키를 서버에 저장하지 않으면서 최초 등록 권한과 세션도 안전하게 관리해야 했습니다.",
    approach: [
      "기기에서 생성되는 개인키는 밖으로 보내지 않고 Supabase에는 공개키와 credential ID만 저장했습니다.",
      "짧게 만료되는 일회용 challenge와 서버 전용 등록 코드를 사용했습니다.",
      "보호 페이지에서 데이터를 읽기 전에 서버가 세션을 확인하도록 구성했습니다.",
    ],
    implementation: [
      {
        title: "WebAuthn 검증",
        description: "origin, RP ID, challenge, 사용자 확인, 서명과 counter를 서버에서 검증해 재사용과 위조 요청을 차단합니다.",
      },
      {
        title: "서버 전용 Supabase",
        description: "Secret Key는 server-only 모듈에서만 사용하고 RLS와 GRANT로 브라우저 역할의 인증 테이블 접근을 제거했습니다.",
      },
      {
        title: "폐기 가능한 세션",
        description: "무작위 세션 토큰은 브라우저의 보안 쿠키에, 토큰 해시는 DB에 저장해 로그아웃 시 즉시 무효화할 수 있습니다.",
      },
    ],
    flow: ["Windows Hello 확인", "기기 개인키로 서명", "서버 공개키 검증", "보안 세션 발급", "비공개 페이지 접근"],
    outcome: [
      "PIN과 개인키를 서버에 저장하지 않는 비밀번호 없는 인증을 구현했습니다.",
      "실제 서명과 PostgreSQL 권한을 포함한 자동 테스트로 주요 공격 경로를 검증했습니다.",
    ],
  },
] as const satisfies readonly Project[];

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
  situation: "하나의 기술에만 머무르기보다 새로운 분야를 직접 경험하며 제가 할 수 있는 일의 범위를 넓혀왔습니다. 임베디드 개발을 시작으로 웹 개발을 경험했고, 현재는 네트워크와 인프라를 학습하며 AI·보안 분야까지 관심을 넓히고 있습니다.",
  action: "임베디드 과정에서는 C/C++, 센서, SPI 통신 등을 학습하고 프로젝트를 진행했습니다. 이후 React와 Next.js를 활용해 웹 서비스를 개발했고, 현재는 라우터와 스위치 등을 직접 구성하며 네트워크와 인프라를 학습하고 있습니다. 최근에는 AI와 보안 분야까지 학습 범위를 확장하고 있습니다.",
  result: "서로 다른 분야를 직접 경험하면서 새로운 기술을 접했을 때 필요한 개념을 스스로 찾아 학습하고 직접 실습하는 방법을 익혔습니다. 익숙한 기술에 머무르기보다 새로운 분야에 도전하며 기술의 범위를 넓혀가는 것이 저의 강점이 되었습니다.",
  evidence: "도전해본 경험",
  evidenceLink: "#evidence-dashboard",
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
