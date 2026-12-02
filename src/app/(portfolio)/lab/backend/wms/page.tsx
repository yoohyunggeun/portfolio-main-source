import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {ProjectIntroduction} from "@/components/projects/project-introduction";
import {wmsPreviewEnabled} from "@/server/wms-api-preview";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"창고관리 WMS":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;return <ProjectIntroduction eyebrow="WAREHOUSE OPERATIONS" title="입고부터 출고까지 위치로 연결합니다" summary="창고의 위치별 재고를 확인하고, 입고·적치·피킹·출고를 기록과 함께 처리하는 업무공간입니다." workspaceHref={wmsPreviewEnabled()?"/lab/backend/wms/workspace":undefined} workspaceLabel="WMS 업무공간 열기" steps={[
{label:"01 · 창고와 위치",title:"물건을 둘 자리를 정합니다",body:"창고 안의 입고 대기·보관·출고 대기 위치와 품목을 관리하고, 위치별 실재고·예약·가용 수량을 확인합니다."},
{label:"02 · 입고와 적치",title:"도착한 물건을 보관합니다",body:"입고 문서의 수량을 입고 대기 위치에 반영한 뒤, 지정한 보관 위치로 전량 적치합니다."},
{label:"03 · 피킹과 출고",title:"예약한 수량을 정확히 내보냅니다",body:"보관 위치에서 예약·피킹해 출고 대기로 옮긴 뒤 출고합니다. 피킹을 취소하면 원래 위치로 반환합니다."},
]} protection={<><p>관리자는 창고·위치·품목을 관리하며, 작업자는 입고·출고와 재고 이동을 처리합니다. 조회 전용 역할은 기록만 확인할 수 있습니다.</p><p>처리 결과와 재고 원장은 함께 기록합니다. 보관한 항목은 연결 조건을 확인해 활성 목록으로 복원할 수 있습니다. 종결 문서는 보관 후 확인을 거쳐 영구 삭제하며, 재고와 이동 원장은 되돌리거나 지우지 않습니다.</p></>} demoNote={<p>합성 자료로 체험하는 프로젝트입니다. 전량 처리와 같은 창고 안 보관 위치 간 이동을 다룹니다. 판매 금액·회계·운송·장비 연동은 포함하지 않습니다.</p>}><details className="project-technical-details"><summary>개발 상세 · 업무 규칙과 확인 범위</summary><p>품목과 위치의 조합으로 수량을 관리합니다. 같은 품목도 서로 다른 위치에 나눠 입고·출고할 수 있습니다. 현재 역할·문서 버전·위치와 수량은 서버가 다시 확인하며, 결과가 불명확한 요청은 원래 요청 번호로만 확인합니다.</p><p>별도 로컬 DB와 실제 화면에서 입고·적치, 같은 품목의 다중 위치 처리, 위치 이동, 할당·피킹 취소와 출고를 확인했습니다. 실제 업무 흐름 검증과 모의 장애·재시도 검증은 별도 근거로 구분하며, 운영 검증으로 확대하지 않습니다.</p></details></ProjectIntroduction>}
