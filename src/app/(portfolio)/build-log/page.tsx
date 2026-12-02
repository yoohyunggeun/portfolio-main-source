import Link from "next/link";
import { TaskList } from "@/components/build-log/task-list";
import { currentTasks } from "@/content/build-log/releases";
import { BuildHistory } from "@/components/build-log/history";
export const metadata = { title: "제작 과정" };
export default function BuildLog() {
  return (
    <section className="page-section">
      <p className="eyebrow">BUILD LOG / GEUNYFOLIO</p>
      <h1>최신 상태도, 지나온 과정도 남깁니다.</h1>
      <p className="lede">
        날짜별 기록 안에서 기능·권한·서버·검증을 나눠 보고, 필요한 항목만
        펼쳐봅니다.
      </p>
      <section className="panel concept-card log-current current-release">
        <span className="log-status">운영 서버 · 후속 로컬 개발</span>
        <div>
          <h2>독립 체험공간 · 분리된 로컬 실행 환경 확인</h2>
          <p className="muted">
            2026.12.01 · 운영 서버 4GB · 여섯 업무 앱은 로컬 개발 단계
          </p>
        </div>
      </section>
      <aside className="panel concept-card current-ui-review">
        <span className="log-status">개발·운영 검증을 구분해 기록합니다</span>
        <p>
          기존 운영 포트폴리오와 여섯 앱의 로컬 개발 상태를 나눠 기록합니다.
          첫 공개부터 방문자가 등록·수정·상태 변경을 체험할 수 있도록,
          서로 영향을 주지 않는 체험공간과 사용량 제한·정리 흐름을 로컬에서 구현했습니다.
          여섯 앱을 순서대로 반영하며 기존 업무와 새 방문자 흐름에 필요한 확인을 마쳤습니다.
          서버 증설은 완료됐지만 정식 개발자 테스트와 후속 앱의 운영 배포·운영 시나리오는
          이후 단계입니다. 분리된 로컬 실행 환경에서 앱을 하나씩 기동해 보호된 접속과 목록·상세, 체험 종료를 확인했습니다. 일부 화면 검사의 미실행 항목과 최초 실패도 구분해 남겼습니다. 실제 운영 배포와 전체 시나리오 시험을 마쳤다는 뜻은 아닙니다. 11월의 운영 반영과 당시 검증 기록도 아래에 그대로 남겨 두었습니다.
        </p>
      </aside>
      <BuildHistory />
      <details className="panel concept-card log-block">
        <summary>현재 작업 계획과 상태</summary>
        <TaskList items={currentTasks} />
        <Link className="text-link" href="/build-log/tasks">
          전체 작업·단계·상태 필터 →
        </Link>
      </details>
      <section className="concept-grid two log-notes">
        <article className="panel concept-card">
          <h2>AI 지원</h2>
          <p className="muted">
            화면·코드 초안, 테스트 자동화와 기록 정리에 AI의 도움을 받았습니다.
          </p>
        </article>
        <article className="panel concept-card">
          <h2>소유자 판단</h2>
          <p className="muted">
            공개 범위·문구·UI 승인과 운영 반영에 대한 선택은 제작자가
            결정합니다.
          </p>
        </article>
      </section>
      <aside className="panel concept-card log-principles">
        <h2>기록 원칙</h2>
        <p className="muted">
          최신 요약과 과거 본문을 구분합니다. 정정은 날짜·이유와 함께 새
          이력으로 연결하고, 당시 상태를 현재 결과로 덮어쓰지 않습니다.
        </p>
        <p className="muted">
          AI 제작 로그 자동 요약은 기획 후보이며, 현재 이 기록은 검토해 작성한
          내용입니다.
        </p>
      </aside>
    </section>
  );
}
