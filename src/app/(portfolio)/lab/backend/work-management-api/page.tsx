import { canReadProjects } from "@/server/access/session";
import { ProjectLock } from "@/components/access/project-lock";
import { ProjectIntroduction } from "@/components/projects/project-introduction";
import { TaskApiPreview } from "@/components/projects/task-api-preview";
import { taskPreviewEnabled } from "@/server/task-api-preview";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: await canReadProjects() ? "팀 업무관리 프로젝트" : "프로젝트 열람 안내", robots: { index: false, follow: false } };
}

export default async function TaskProject() {
  if (!await canReadProjects()) return <ProjectLock />;
  const local = taskPreviewEnabled();
  return <ProjectIntroduction eyebrow="TEAM WORKSPACE" title="팀 업무를 하나의 흐름으로" summary="프로젝트의 업무를 나누고, 담당자·기한·진행 상황을 한눈에 관리하는 업무공간입니다." workspaceHref={local?"/lab/backend/work-management-api/workspace":undefined} workspaceLabel="Taskflow 업무공간 열기" steps={[
    {label:"01 · 프로젝트와 담당 업무",title:"함께할 업무를 정리합니다",body:"참여한 프로젝트에서 내 업무와 기한을 확인하고, 업무별 담당자와 해야 할 일을 정리합니다."},
    {label:"02 · 보드와 상세",title:"필요한 업무를 찾아 수정합니다",body:"할 일·진행 중·완료 보드를 오가며, 상세 화면에서 내용·담당자·기한을 확인하고 수정합니다."},
    {label:"03 · 상태와 이력",title:"진행 과정과 기록을 남깁니다",body:"상태를 바꾸면 변경 이력을 함께 확인합니다. 정리할 업무는 원상태로 보관하고 별도로 영구 삭제할 수 있습니다."},
  ]} protection={<><p>프로젝트 관리자는 전체 업무를, 멤버는 현재 맡은 업무를 변경합니다. 다른 수정이 먼저 반영되면 최신 내용을 확인한 뒤 이어갈 수 있습니다.</p><p>보관은 원본과 이력을 유지하며 기존 진행 상태 그대로 활성 목록에 복원할 수 있습니다. 영구 삭제는 관리자가 대상 이름과 연결 이력을 확인한 뒤 실행하며, 삭제 후 되돌릴 수 없습니다.</p></>} demoNote={<p>합성 자료와 시연 역할로 체험합니다. 실제 회사 자료를 입력하지 마세요. 화면의 수량은 불러온 범위만 표시하며 댓글·첨부는 포함하지 않습니다.</p>}>
    <details className="project-technical-details"><summary>개발 상세 · 기술 구조와 검증 근거</summary>
      <section className="career-section">
        <h2>프로젝트에서 확인할 수 있는 것</h2>
        <ol className="detail-list">
          <li><strong>프로젝트 선택과 현황</strong> — 참여한 프로젝트를 선택하고 내 업무·기한 지연·완료 현황을 확인합니다.</li>
          <li><strong>보드와 목록</strong> — 할 일·진행 중·완료를 나눠 보고, 검색·상태·담당 업무로 필요한 작업을 찾습니다.</li>
          <li><strong>업무 상세와 편집</strong> — 내용, 담당자와 기한을 확인하고 권한이 있는 업무를 수정합니다.</li>
          <li><strong>상태 변경과 이력</strong> — 진행 상태를 바꾸면 새 버전과 변경 이력을 다시 확인할 수 있습니다.</li>
          <li><strong>보관과 영구 삭제</strong> — 관리자는 진행 상태를 유지해 업무를 보관하고, 보관 목록에서 대상과 연결 이력을 확인한 뒤 별도로 영구 삭제할 수 있습니다.</li>
        </ol>
        <p className="muted">화면 수량은 실제 API에서 불러온 업무 범위로 계산합니다. 추가 페이지가 있으면 이를 표시하며 전체 프로젝트 통계로 오인하지 않도록 했습니다.</p>
      </section>

      <section className="career-section">
        <h2>화면과 API가 연결되는 구조</h2>
        <p>Next.js 업무공간과 Java·Spring Boot API, MySQL을 연결했습니다. 포트폴리오 열람 권한과 업무 프로젝트의 역할은 따로 확인합니다.</p>
        <ol className="detail-list">
          <li><strong>업무공간</strong>에서 현재 사용자, 프로젝트 역할, 멤버와 업무를 조회합니다.</li>
          <li><strong>서버 전용 adapter</strong>가 허용된 요청만 시험 API로 전달합니다. 토큰과 DB 자격은 브라우저에 전달하지 않습니다.</li>
          <li><strong>백엔드 서비스</strong>는 프로젝트 역할을 확인하고 업무 행을 잠근 뒤 담당자·현재 세션·버전과 보관 상태를 검사합니다.</li>
          <li><strong>같은 트랜잭션</strong>에서 업무 변경과 이력 기록을 함께 저장하고, 실패하면 롤백합니다.</li>
          <li><strong>화면</strong>은 반영된 새 업무 버전과 이력을 다시 조회합니다. 오래된 버전은 자동으로 덮어쓰지 않습니다.</li>
        </ol>
        <p className="muted">핵심 동작: 프로젝트별 ADMIN/MEMBER · ETag/If-Match · 행 잠금 · 업무/이력 원자 저장 · keyset 페이지네이션 · 검증 TLS 연결.</p>
      </section>

      <section className="career-section">
        <h2>검증한 동작</h2>
        <div className="task-api-table">
          <table>
            <thead><tr><th>검증 단계</th><th>확인한 내용</th></tr></thead>
            <tbody>
              <tr><td>업무공간 실제 기능</td><td>업무 1개를 등록해 내용·담당자·기한 수정, 진행·완료 전환, 이력과 보관을 확인했습니다. 기존 업무 12개의 내용은 전후 동일했습니다.</td></tr>
              <tr><td>역할과 동시 수정</td><td>프로젝트별 멤버/관리자 표시, 멤버의 타인 업무 변경 거부, 오래된 버전의 수정 거부를 확인했습니다.</td></tr>
              <tr><td>멤버 API와 예제 준비</td><td>백엔드의 역할·프로젝트별 HTTP 9개 사례를 확인했습니다. 기존 4개 업무를 보존하고 정상 API로 예제 8개를 추가했습니다.</td></tr>
              <tr><td>화면과 연결 경계</td><td>PC·모바일, 키보드 상세 열기/닫기, 제한 방문자 차단, 동일 출처·본문 한도·비밀 비노출을 확인했습니다.</td></tr>
              <tr><td>초기 API 검증</td><td>별도 MySQL TLS·HTTP 환경에서 기능 결과 15개와 DB 중단·복구 1개를 검증했습니다. 당시 605개 assertion은 독립 기능 수가 아니며, 이번 변경에서 전체를 재실행한 결과도 아닙니다.</td></tr>
            </tbody>
          </table>
        </div>
        <p className="muted">백엔드 API 검증과 프론트 업무공간 검증은 각 단계의 근거로 구분합니다. 이를 합산해 새 전체 시험이나 운영 검증 완료로 표시하지 않습니다.</p>
      </section>

      <section className="career-section">
        <h2>현재 제공 범위</h2>
        <p>소유자 PC의 별도 시험 환경에서 실제 업무 데이터와 API로 동작합니다. 예제는 합성 자료이며 공개 서비스로 배포하지 않았습니다.</p>
        <p>현재 범위는 팀 업무, 권한, 이력과 보관 후 영구 삭제입니다. 실회원가입·Google 로그인·댓글·첨부·우선순위는 포함하지 않습니다. 생성 결과가 불명확하면 자동 재요청하지 않고 목록과 이력을 먼저 확인합니다.</p>
      </section>

      <details className="team-devtools">
        <summary>개발자용 근거 · API 계약 · 버전 보기</summary>
        <h2>주요 API 계약</h2>
        <pre className="task-api-result">{[
          "GET /api/v1/session",
          "GET /api/v1/projects",
          "GET /api/v1/projects/{projectId}/members",
          "GET · POST /api/v1/projects/{projectId}/tasks",
          "GET · PATCH /api/v1/projects/{projectId}/tasks/{taskId}",
          "POST /api/v1/projects/{projectId}/tasks/{taskId}/transitions",
          "POST /api/v1/projects/{projectId}/tasks/{taskId}/archive",
          "GET /api/v1/projects/{projectId}/tasks/{taskId}/events",
          "GET /api/v1/projects/{projectId}/tasks/{taskId}/deletion-preview",
          "DELETE /api/v1/projects/{projectId}/tasks/{taskId}",
        ].join("\n")}</pre>
        <p className="muted">401 인증 실패 · 403 권한 거부 · 404 대상 없음/다른 프로젝트 · 409 상태 충돌 · 412 오래된 버전 · 428 버전 누락 · 503 저장소 장애/결과 불명확을 구분합니다.</p>
        <h3>근거 버전</h3>
        <ul className="detail-list">
          <li>초기 API: e4aa9b0 / JAR 164578… — acceptance-run2.safe.json, outage-recovery.safe.json.</li>
          <li>멤버 API·예제 보존: c1e57bb / JAR ec33c02… — workspace-members.safe.json, workspace-preservation.safe.json.</li>
          <li>업무공간 기능 검증: a8ff920 — task-workspace/results.safe.json, security.safe.json, PC·모바일 캡처. 초기 실패와 같은 업무를 재사용한 재개 과정은 별도 보존했습니다.</li>
        </ul>
        <p className="muted">이전 해시는 해당 검증 시점의 기준입니다. Linux 운영 배포·실서비스 인증·실시그널 drain·부하 시험을 수행한 것으로 확장하지 않습니다.</p>
        <h3>코드와 명세 위치</h3>
        <p className="muted">업무공간: task-workspace.tsx · 서버 연결: task-api-preview.ts · 요청 진입: Api.java · 권한/버전/트랜잭션: TaskService.java · 계약: docs/openapi.json.</p>
        <h3>명령어로 확인</h3>
        <p className="muted">백엔드 프로젝트 폴더에서 PowerShell 7로 실행합니다. 로컬 helper가 시험용 자격을 읽습니다.</p>
        <pre className="task-api-result">{[
          "./scripts/call.ps1 -Role adminA -Path '/api/v1/projects'",
          "./scripts/call.ps1 -Role guest -Path '/api/v1/projects/{projectA}/tasks'",
        ].join("\n")}</pre>
      </details>

      {local && <details className="team-devtools"><summary>개발자용 API 요청 도구</summary><TaskApiPreview /></details>}
    </details>
  </ProjectIntroduction>;
}
