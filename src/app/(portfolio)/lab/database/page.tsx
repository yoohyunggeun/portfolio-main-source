import Link from "next/link";
import { canReadProjects } from "@/server/access/session";
import { ProjectLock } from "@/components/access/project-lock";
import { LabNav } from "@/components/projects/lab-nav";
import { DatabaseExplorer } from "@/components/projects/database-explorer";
import projects from "@/content/projects/database.generated.json";

export const metadata={title:"DB 설계 · 테이블과 쿼리"};
export const dynamic="force-dynamic";
export default async function DatabasePage({searchParams}:{searchParams:Promise<{project?:string|string[]}>}){
 if(!(await canReadProjects()))return <ProjectLock/>;
 const params=await searchParams;
 const selected=projects.find(p=>p.id===params.project)??projects[0];
 return <section className="page-section database-page">
  <p className="eyebrow lab-label">PERSONAL PROJECTS / DATABASE</p>
  <h1>데이터 구조와 쿼리</h1>
  <p className="lede">업무 화면 뒤에서 데이터가 연결되고 기록되는 방식을 살펴보세요.</p>
  <LabNav area="database"/>
  <div className="db-intro"><p><strong>6개 프로젝트 · {projects.reduce((sum,p)=>sum+p.tables.length,0)}개 핵심 업무 테이블 · 18개 대표 쿼리</strong></p><p>로컬 개발 소스의 마이그레이션과 실제 서비스 SQL을 기준으로 정리했습니다. 운영 DB 실시간 조회가 아니며, 핵심 업무 모델을 선택해 설명한 자료이며 전체 실테이블 목록이 아닙니다. 접속 정보·세션·체험공간 제어 테이블과 데이터 값은 별도 범위로 포함하지 않습니다.</p></div>
  <nav className="db-project-nav" aria-label="DB 프로젝트 선택">{projects.map(p=><Link key={p.id} prefetch={false} href={`/lab/database?project=${p.id}`} aria-current={p.id===selected.id?"page":undefined}>{p.title}</Link>)}</nav>
  <DatabaseExplorer key={selected.id} project={selected}/>
  <p className="db-source">기준: 2026-12-01 개발 소스 · SQL은 설명용 읽기 전용 · 운영 미반영</p>
 </section>;
}
