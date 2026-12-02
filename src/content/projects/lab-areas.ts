export const labAreas = [
  { slug: "frontend", title: "Frontend", description: "구현한 프론트엔드 기능", summary: "화면 전환, 비동기 검색, 상태 복구를 어떻게 구현했는지 살펴보세요.", examples: "화면 전환 · 비동기 검색 · 상태 복구", status: "" },
  { slug: "backend", title: "Backend", description: "API와 업무 규칙", summary: "재고·업무·창고·생산·결재·설비를 관리하는 6개 프로젝트의 화면과 업무 규칙을 확인하세요.", examples: "ERP · Taskflow · WMS · MES · 전자결재 · CMMS", status: "개발 검증 완료 · 운영 미반영" },
  { slug: "database", title: "Database", description: "데이터 구조와 쿼리", summary: "6개 프로젝트의 실제 테이블 관계와 컬럼, 대표 쿼리와 설계 의도를 살펴보세요.", examples: "테이블 관계 · 컬럼·제약조건 · 실제 서비스 SQL", status: "실제 개발 소스 기준 · 읽기 전용" },
  { slug: "server", title: "Server", description: "배포와 운영", summary: "애플리케이션을 실행할 환경과 서버 상태를 확인하는 방법을 다룹니다.", examples: "서버 구성 · 상태 모니터링", status: "기획 후보" },
  { slug: "ai-llm", title: "AI / LLM", description: "AI를 활용하는 기능", summary: "문서에서 필요한 내용을 찾고 답변의 근거를 보여주는 기능을 탐색합니다.", examples: "AI 문서 검색", status: "기획 후보" },
] as const;
