export const requirementCards = [
  { number: "01", title: "무엇을 잠글지 먼저 가른다", description: "공개 소개는 유지하고 서버 인증 뒤에만 내려오는 비공개 공간을 분리합니다.", criteria: ["C13 공개/비공개 영역 구분", "C14 비공개 항목 3개 이상", "C15–C18 인증 전 화면·API·HTML 차단"] },
  { number: "02", title: "패스키를 등록한다", description: "서버 challenge로 공개키를 등록하고 알아볼 수 있는 이름을 붙입니다.", criteria: ["C19–C20 매번 다른 challenge", "C21–C23 공개키만 저장", "C24–C26 이름·취소·저장 위치"] },
  { number: "03", title: "패스키로 들어간다", description: "저장한 공개키로 새 challenge의 서명을 확인한 뒤 DB 세션을 발급합니다.", criteria: ["C27–C31 서명 검증과 재사용 거절", "C32–C34 폐기 가능한 세션", "C35 비밀번호 입력란 없음"] },
  { number: "04", title: "기기를 잃어버렸을 때", description: "여러 Passkey를 등록하고 이름·등록일을 확인하며 개별 삭제합니다.", criteria: ["C42 Passkey 두 개", "C43 이름·등록일 목록", "C44–C46 삭제·마지막 키 보호"] },
  { number: "05", title: "안 열리는지 확인하고 기록한다", description: "성공과 거절 요청을 나란히 남기고 구현·검증·한계를 설명합니다.", criteria: ["C01–C12 공개 URL·기존 소개·시연 고지", "C36–C41 계정 자료 격리", "C47–C53 설명·검증·AI 역할"] },
] as const;
