import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {ProjectIntroduction} from "@/components/projects/project-introduction";
import {mesPreviewEnabled} from "@/server/mes-api-preview";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"생산관리 MES":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;return <ProjectIntroduction eyebrow="PRODUCTION OPERATIONS" title="생산지시부터 양품 실적까지 연결합니다" summary="지시별 자재 소요량을 정하고, 자재 예약·투입과 양품·불량 실적을 수량 원장으로 확인하는 생산 업무공간입니다." workspaceHref={mesPreviewEnabled()?"/lab/backend/mes/workspace":undefined} workspaceLabel="MES 업무공간 열기" steps={[
{label:"01 · 계획과 자재",title:"필요한 수량을 먼저 확인합니다",body:"자재와 완제품을 등록하고 자재를 입고합니다. 지시별 계획수량과 개당 투입표로 전체 자재 소요량을 계산합니다."},
{label:"02 · 예약과 투입",title:"확정한 자재로 생산을 시작합니다",body:"지시 확정은 자재 예약, 생산 시작은 전량 투입·소비입니다. 투입 전 취소는 예약을 반환하며 투입 후에는 취소하지 않습니다."},
{label:"03 · 실적과 기록",title:"양품과 불량을 함께 기록합니다",body:"계획 전량을 양품·불량으로 나눠 한 번에 확정합니다. 양품만 완제품 재고에 반영하고, 생산 실적과 수량 원장을 함께 확인합니다."},
]} protection={<><p>관리자는 품목·자재 입고와 보관·복원·영구삭제를, 생산 담당은 계획·투입·실적 처리를 담당합니다. 조회 전용 역할은 기록만 확인합니다.</p><p>보관한 지시는 기존 상태 그대로 복원합니다. 영구삭제 후에도 수량 원장·숫자 실적과 최소 관계 정보는 남으며, 재고나 이미 완료한 생산을 되돌리지 않습니다.</p></>} demoNote={<p>합성 자료로 체험하는 프로젝트입니다. ERP·WMS와 직접 연결하지 않으며 설비·센서·로트·공정 라우팅·부분실적과 실적 정정은 포함하지 않습니다.</p>}><details className="project-technical-details"><summary>개발 상세 · 처리 규칙</summary><p>같은 생산지시의 상태·자재 수량·실적·이력을 함께 저장합니다. 현재 권한과 버전은 서버가 다시 확인하며, 결과 불명은 원래 요청 번호로만 확인합니다. 목록 수량은 현재 불러온 범위이고 이력은 페이지 단위로 조회합니다.</p></details></ProjectIntroduction>}
