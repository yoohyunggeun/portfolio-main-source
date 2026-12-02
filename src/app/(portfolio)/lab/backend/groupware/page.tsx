import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {ProjectIntroduction} from "@/components/projects/project-introduction";
import {gwDemoNotice} from "@/lib/approval-verification";
import {groupwarePreviewEnabled} from "@/server/groupware-api-preview";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"전자결재·그룹웨어":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;return <ProjectIntroduction eyebrow="APPROVAL WORKSPACE" title="기안부터 순차 결재까지 이어집니다" summary="문서를 작성하고 결재선을 정해 상신합니다. 현재 결재자의 승인·반려와 작성자의 회수·재상신을 회차별 본문과 이력으로 확인하는 업무공간입니다." workspaceHref={groupwarePreviewEnabled()?"/lab/backend/groupware/workspace":undefined} workspaceLabel="전자결재 업무공간 열기" steps={[
{label:"01 · 기안과 결재선",title:"검토할 내용과 순서를 정합니다",body:"일반·구매·휴가 문서를 작성하고 활성 구성원으로 순차 결재선을 정합니다. 상신한 본문과 결재선은 해당 회차에 고정됩니다."},
{label:"02 · 승인과 반려",title:"현재 차례의 결재자가 처리합니다",body:"한 명씩 순서대로 검토하고 승인·반려 의견을 남깁니다. 관리자는 다른 결재자를 대신 승인할 수 없습니다."},
{label:"03 · 회수와 재상신",title:"이전 결과를 남기고 다시 시작합니다",body:"승인 이력이 생기기 전에는 작성자가 회수할 수 있습니다. 반려·회수 문서를 수정해 상신하면 이전 승인과 분리된 새 회차가 시작됩니다."},
]} protection={<><p>초안은 작성자와 조직 관리자만, 상신 후에는 현재 결재선의 참여자가 추가로 볼 수 있습니다. 이전 결재선에서 제외된 사용자는 문서와 과거 회차를 열람할 수 없습니다.</p><p>종결 문서는 원래 상태로 보관·복원합니다. 관리자가 영구삭제하면 모든 본문·회차·결재 의견·이력을 제거하고 내용을 담지 않는 최소 식별·삭제 확인 기록만 남깁니다.</p></>} demoNote={<p>{gwDemoNotice} 실제 인사·구매·SSO, 첨부·채팅·일정·알림과 연결하지 않습니다.</p>}><details className="project-technical-details"><summary>개발 상세 · 처리와 열람 규칙</summary><p>문서의 현재 버전·참여자·결재 차례는 서버가 다시 확인합니다. 결과 불명은 원래 요청 번호로만 확인하며, 회차·처리 이력은 페이지 단위로 읽습니다. 이전 회차를 검토하는 화면에서는 현재 문서를 승인하지 않습니다.</p></details></ProjectIntroduction>}
