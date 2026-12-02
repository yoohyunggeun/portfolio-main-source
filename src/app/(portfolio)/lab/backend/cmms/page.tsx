import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {ProjectIntroduction} from "@/components/projects/project-introduction";
import {cmmsPreviewEnabled} from "@/server/cmms-api-preview";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"설비·정비관리 CMMS":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;return <ProjectIntroduction eyebrow="MAINTENANCE OPERATIONS" title="설비의 고장부터 점검 결과까지 연결합니다" summary="설비별 담당자와 위치를 관리하고, 고장 접수·정비 배정과 예방점검 결과를 하나의 처리 이력으로 확인하는 업무공간입니다." workspaceHref={cmmsPreviewEnabled()?"/lab/backend/cmms/workspace":undefined} workspaceLabel="CMMS 업무공간 열기" steps={[
{label:"01 · 설비와 접수",title:"어디서 무엇이 발생했는지 확인합니다",body:"설비 위치·관리 담당자를 등록하고 증상과 우선순위를 적어 고장을 접수합니다. 진행 중인 정비와 예정 점검을 설비별로 확인합니다."},
{label:"02 · 배정과 정비",title:"담당자가 처리 과정을 남깁니다",body:"관리자가 정비 담당자를 배정하고, 해당 담당자가 작업을 시작해 조치 결과를 기록합니다. 정비 시작 이후에는 취소하거나 완료 상태를 되돌리지 않습니다."},
{label:"03 · 점검과 기록",title:"예정일과 점검 결과를 함께 봅니다",body:"수동으로 예정일·체크리스트를 정해 예방점검을 계획합니다. 항목별 정상·이상과 조치 의견을 기록하고 완료 이력으로 확인합니다."},
]} protection={<><p>관리자는 설비·배정·점검계획과 보관·복원·영구삭제를, 정비 담당자는 본인에게 배정된 작업을 처리합니다. 요청자는 고장을 접수하고 조회 역할은 기록을 확인합니다.</p><p>보관 해제는 기존 상태를 유지합니다. 완료 문서의 본문을 영구삭제해도 설비·담당자 관계와 완료 시각·점검 수량 기록은 남습니다.</p></>} demoNote={<p>합성 자료로 체험하는 프로젝트입니다. 예방점검은 수동 계획이며 자동 알림·스케줄러, IoT 센서, 부품 구매·금액과 다른 프로젝트 DB 연결은 포함하지 않습니다.</p>}><details className="project-technical-details"><summary>개발 상세 · 처리 규칙</summary><p>현재 권한·버전·연결 설비 상태를 서버가 다시 확인합니다. 결과 불명은 원래 요청 번호로만 확인합니다. 목록은 불러온 범위의 수량이며 이력은 페이지 단위로 조회합니다. 점검의 이상 결과가 정비를 자동 생성하지 않습니다.</p></details></ProjectIntroduction>}
