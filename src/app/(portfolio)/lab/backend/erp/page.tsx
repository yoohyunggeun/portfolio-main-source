import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {ProjectIntroduction} from "@/components/projects/project-introduction";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"재고·주문 ERP":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;return <ProjectIntroduction eyebrow="STOCK & ORDER" title="재고와 주문을 하나의 흐름으로" summary="상품을 등록하고 입고한 뒤, 주문의 확정부터 출고까지 직접 관리하는 업무공간입니다." workspaceHref="/lab/backend/erp/workspace" workspaceLabel="ERP 업무공간 열기" steps={[
{label:"01 · 상품과 가격",title:"판매할 상품을 준비합니다",body:"상품명·판매 단가·원가와 예제 세금을 설정하고 현재 재고를 확인합니다."},
{label:"02 · 입고와 주문",title:"수량을 채우고 주문을 만듭니다",body:"입고한 수량에서 주문을 확정하면 가용 재고가 예약됩니다. 주문 금액은 작성 시점의 가격으로 보존됩니다."},
{label:"03 · 출고와 이력",title:"처리 결과를 끝까지 확인합니다",body:"출고는 실재고를 차감하고, 취소는 예약을 반환합니다. 변경 이력과 이동 원장으로 흐름을 확인합니다."},
]} protection={<><p>관리자는 상품·입고·출고를, 영업 담당은 주문 작성·확정·취소를 관리합니다. 다른 수정이나 재고 부족이 발생하면 현재 상태를 확인한 뒤 이어갈 수 있습니다.</p><p>사용하지 않는 항목은 보관하고 필요하면 원래 상태로 활성 목록에 복원합니다. 삭제 조건을 충족한 항목만 확인 후 영구 삭제합니다. 주문을 삭제해도 재고 이동 원장은 남습니다.</p></>} demoNote={<p>별도 시험 데이터로 동작합니다. 금액은 KRW 정수 원, 세율은 변경 가능한 예제 설정입니다. 실제 세무·결제·배송·회계 업무는 포함하지 않습니다.</p>}/>}
