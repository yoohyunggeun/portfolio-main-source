"use client";

import { useState } from "react";

type Table = { name:string; columns:{name:string;definition:string}[]; relationships:{definition:string;target:string}[]; changes:{migration:string;sql:string}[] };
export type DatabaseProject = {id:string;title:string;summary:string;defaultTable:string;tables:Table[];queries:{title:string;sql:string;explanation:string;source:string;line:number}[];design:string[];migrations:string[];service:string};
const purposes:Record<string,string> = {
 organization:"조직",app_user:"사용자 표시 정보",membership:"조직 구성원·역할",project:"업무 프로젝트",project_member:"프로젝트 구성원·역할",task:"업무 본문·상태",task_event:"업무 변경 이력",task_deletion:"삭제 요청 처리 기록",task_restore_request:"복원 요청 처리 기록",product:"상품·현재 가격",inventory:"품목별 재고·예약",sales_order:"주문·상태·합계",order_line:"주문 품목·가격 스냅샷",stock_movement:"재고 이동 원장",order_event:"주문 변경 이력",product_event:"상품 변경 이력",deletion_record:"최소 삭제 기록",idempotency_record:"요청 재시도·응답 기록",resource_identity:"최소 자원 식별자",warehouse:"창고",location:"창고 내 위치",item:"품목 마스터",warehouse_document:"입고·출고 문서",document_line:"창고 문서 품목·위치",inventory_balance:"위치·품목별 재고·예약",resource_event:"자원 변경 이력",stock_journal:"수량 증감 원장",deletion_receipt:"최소 삭제 기록",production_order:"생산지시·수량·상태",material_line:"지시별 자재 소요 스냅샷",production_result:"양품·불량 숫자 실적",document_identity:"최소 문서 식별자",document:"현재 결재 문서",document_approver:"현재 문서 결재선",submission:"상신 회차별 본문",approval_step:"회차별 결재 단계·결정",document_event:"결재 문서 이력",approval_verification:"승인 기록 검증 지문",asset:"설비 마스터",work_order:"고장 접수·정비 결과",inspection:"예방점검 계획·결과",checklist_item:"점검 항목·판정·의견",completion_fact:"최소 완료 사실",inspection_sheet_snapshot:"점검 완료 당시 표시 정보"
};
export function DatabaseExplorer({project}:{project:DatabaseProject}) {
 const [view,setView]=useState("structure");
 const [selected,setSelected]=useState(project.defaultTable);
 const [search,setSearch]=useState("");
 const table=project.tables.find(t=>t.name===selected)!;
 const incoming=project.tables.flatMap(t=>t.relationships.filter(r=>r.target===table.name).map(r=>({name:t.name,definition:r.definition})));
 const filtered=project.tables.filter(t=>(t.name+" "+(purposes[t.name]??"")).toLowerCase().includes(search.toLowerCase()));
 function choose(name:string){setSelected(name);}
 return <div className="db-explorer">
  <header className="db-project-heading"><div><p className="eyebrow">{project.id.toUpperCase()} / MYSQL</p><h2>{project.title}</h2><p className="muted">{project.summary}</p></div><p className="db-count">테이블 {project.tables.length}개 · 대표 쿼리 {project.queries.length}개</p></header>
  <div role="tablist" aria-label="DB 설계 보기" className="db-view-tabs">
   {[["structure","테이블·관계"],["queries","대표 쿼리"],["design","설계 의도"]].map(([id,label])=><button key={id} type="button" role="tab" id={`db-tab-${id}`} aria-selected={view===id} aria-controls={`db-panel-${id}`} tabIndex={view===id?0:-1} onKeyDown={e=>{const ids=["structure","queries","design"];const i=ids.indexOf(id);const next=e.key==="ArrowRight"?ids[(i+1)%3]:e.key==="ArrowLeft"?ids[(i+2)%3]:e.key==="Home"?ids[0]:e.key==="End"?ids[2]:null;if(next){e.preventDefault();setView(next);document.getElementById(`db-tab-${next}`)?.focus();}}} onClick={()=>setView(id)}>{label}</button>)}
  </div>
  {view==="structure"&&<div role="tabpanel" id="db-panel-structure" aria-labelledby="db-tab-structure" className="db-structure">
   <aside className="db-table-picker"><label htmlFor="db-table-search">테이블 찾기</label><input id="db-table-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="테이블명 또는 역할 검색"/><p className="muted">{filtered.length}개 표시</p><nav aria-label={`${project.title} 테이블`}>{filtered.map(t=><button type="button" aria-pressed={t.name===selected} key={t.name} onClick={()=>choose(t.name)}><code>{t.name}</code><span>{purposes[t.name]??"업무 데이터"}</span></button>)}</nav>{!filtered.length&&<p role="status">일치하는 테이블이 없습니다.</p>}</aside>
   <article className="db-table-detail" aria-live="polite">
    <header><p className="eyebrow">TABLE</p><h3>{table.name}</h3><p>{purposes[table.name]??"업무 데이터"}</p></header>
    <section className="db-relations" aria-label="선택 테이블 관계도"><h4>테이블 관계</h4><p className="muted">외래키를 가진 테이블 → 참조 대상 · 버튼을 누르면 해당 구조로 이동합니다.</p>
     <div className="db-relation-focus"><code>{table.name}</code></div>
     {table.relationships.map((r,i)=><div className="db-relation-row" key={`out-${i}`}><span><code>{table.name}</code> → <button type="button" onClick={()=>choose(r.target)}>{r.target}</button></span><code>{r.definition}</code></div>)}
     {incoming.map((r,i)=><div className="db-relation-row" key={`in-${i}`}><span><button type="button" onClick={()=>choose(r.name)}>{r.name}</button> → <code>{table.name}</code></span><code>{r.definition}</code></div>)}
     {!table.relationships.length&&!incoming.length&&<p>마이그레이션에 선언된 외래키 연결이 없습니다.</p>}
    </section>
    <h4>컬럼 구조 <span className="muted">{table.columns.length}개</span></h4><p className="muted">최초 정의와 이후 ADD COLUMN을 반영했습니다. 제약·인덱스의 변경 과정은 아래 원본 DDL에서 확인할 수 있습니다.</p>
    <div className="db-table-scroll" tabIndex={0} role="region" aria-label={`${table.name} 컬럼 구조`}><table><thead><tr><th scope="col">컬럼</th><th scope="col">자료형·조건</th></tr></thead><tbody>{table.columns.map(c=><tr key={c.name}><th scope="row"><code>{c.name}</code></th><td><code>{c.definition.slice(c.name.length).trim()}</code></td></tr>)}</tbody></table></div>
    <details className="db-ddl"><summary>원본 DDL·제약·인덱스 변경 이력 ({table.changes.length})</summary><p className="muted">적용 순서의 원문입니다. 뒤의 ALTER가 앞선 CHECK를 대체할 수 있으며, 아래 전체를 함께 읽어야 합니다.</p>{table.changes.map((c,i)=><section key={i}><h4>{c.migration}</h4><pre tabIndex={0} aria-label={`${table.name} ${c.migration} DDL`}><code>{c.sql}</code></pre></section>)}</details>
   </article>
  </div>}
  {view==="queries"&&<section role="tabpanel" id="db-panel-queries" aria-labelledby="db-tab-queries" className="db-queries"><p className="db-note">실제 서비스의 SQL 문장을 발췌했습니다. ?는 바인딩 값이며, 조회 기본 문장에는 선택 필터·커서 조건이 추가될 수 있습니다. 이 화면에서 쿼리를 실행하지 않습니다.</p>{project.queries.map((q,i)=><article className="panel" key={q.title}><p className="eyebrow">QUERY {String(i+1).padStart(2,"0")}</p><h3>{q.title}</h3><p>{q.explanation}</p><pre tabIndex={0} aria-label={`${q.title} SQL`}><code>{q.sql}</code></pre><p className="db-source">근거 · {q.source}:{q.line}</p></article>)}</section>}
  {view==="design"&&<section role="tabpanel" id="db-panel-design" aria-labelledby="db-tab-design" className="db-design"><h3>데이터를 나눈 이유</h3>{project.design.map((text,i)=><article className="panel" key={text}><p className="eyebrow">{String(i+1).padStart(2,"0")}</p><p>{text}</p></article>)}<details><summary>마이그레이션 근거 {project.migrations.length}개</summary><ul>{project.migrations.map(m=><li key={m}><code>{m}</code></li>)}</ul><p>대표 쿼리 근거: {project.service}</p></details></section>}
 </div>;
}
