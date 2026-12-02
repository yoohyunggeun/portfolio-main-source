import { canReadProjects } from "@/server/access/session";
import { ProjectLock } from "@/components/access/project-lock";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { paginate, Pagination } from "@/components/projects/pagination";
import { LabNav } from "@/components/projects/lab-nav";
import { personalProjects } from "@/content/projects/personal";

const areas = {
  frontend: {
    title: "Frontend",
    description:
      "화면 전환, 비동기 요청, 상태 동기화, 서버 연동을 구현한 프로젝트입니다.",
    candidates: [],
  },
  backend: {
    title: "Backend",
    description: "API, 데이터 모델, 인증·권한과 테스트를 설계합니다.",
    candidates: [],
  },
  server: {
    title: "Server",
    description: "서버 구성과 운영 흐름을 정리합니다.",
    candidates: ["서버 구성·모니터링"],
  },
  "ai-llm": {
    title: "AI / LLM",
    description: "AI 활용 흐름과 검색 출처, 응답 품질을 검토합니다.",
    candidates: ["AI 문서 검색 시스템", "AI 제작 로그 요약"],
  },
};

const filters = [
  ["", "전체"],
  ["javascript", "JavaScript"],
  ["react", "React"],
  ["typescript-nextjs", "TypeScript + Next.js"],
];

export function generateStaticParams() {
  return Object.keys(areas).map((area) => ({ area }));
}

type Props = {
  params: Promise<{ area: string }>;
  searchParams: Promise<{ tech?: string | string[]; page?: string | string[] }>;
};

export default async function LabArea({ params, searchParams }: Props) {
  if (!(await canReadProjects())) return <ProjectLock />;
  const { area } = await params;
  if (!Object.hasOwn(areas, area)) notFound();
  const { title, description, candidates } = areas[area as keyof typeof areas];
  const { tech, page } = await searchParams;
  const active =
    typeof tech === "string" && filters.some(([value]) => value === tech)
      ? tech
      : "";
  const frontend = area === "frontend";
  const projects = frontend
    ? personalProjects.filter(
        (project) =>
          active === "" || active === "react" || active === project.language,
      )
    : [];

  const results = paginate(projects, page);
  function pageHref(number: number) {
    const params = new URLSearchParams();
    if (active) params.set("tech", active);
    if (number > 1) params.set("page", String(number));
    return params.size ? `/lab/frontend?${params}` : "/lab/frontend";
  }

  return (
    <section className="page-section">
      <p className="eyebrow lab-label">
        PERSONAL PROJECTS / {title.toUpperCase()}
      </p>
      <h1>{frontend ? "구현한 프론트엔드 기능" : `${title} Projects`}</h1>
      <p className="lede">{description}</p>
      <div className="lab-filters">
        <LabNav area={area} />
        {frontend && (
          <nav className="concept-tabs" aria-label="기술 필터">
            {filters.map(([value, label]) => (
              <Link
                prefetch={false}
                key={value}
                href={value ? `/lab/frontend?tech=${value}` : "/lab/frontend"}
                aria-current={active === value ? "true" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {frontend && (
        <p className="muted list-count" role="status">
          전체 {projects.length}개
          {projects.length > 0 && ` · ${results.start + 1}–${results.end}번째`}
        </p>
      )}
      <ul className="concept-grid three frontend-project-grid">
        {results.items.map((project) => (
          <li key={project.slug} className="panel concept-card">
            <div className="lab-project-preview">
              <Image
                src={`/images/demos/${project.slug}.png`}
                alt=""
                {...project.capture}
                unoptimized
              />
            </div>
            <h2>{project.title}</h2>
            <p className="muted">{project.tech}</p>
            <p className="muted">{project.summary}</p>
            <ul className="lab-tech-tags" aria-label="활용 기술">
              {project.technologies.map(({ name }) => (
                <li key={name}>{name}</li>
              ))}
              <li>{project.topic}</li>
            </ul>
            <Link
              prefetch={false}
              className="text-link"
              href={`/lab/projects/${project.slug}`}
            >
              구현 과정과 코드 보기 →
            </Link>
          </li>
        ))}
        {area === "backend" && [
          {name:"설비·정비관리 CMMS",category:"MAINTENANCE OPERATIONS",summary:"설비별 고장 접수·정비 배정과 예방점검 결과를 처리 이력으로 연결합니다.",features:["고장·정비", "예방점검", "완료 기록"],href:"/lab/backend/cmms",status:"로컬 개발 프로젝트"},
          {name:"전자결재·그룹웨어",category:"APPROVAL WORKSPACE",summary:"문서 기안과 순차 결재, 반려·회수·재상신을 회차별 본문과 이력으로 연결합니다.",features:["문서 기안", "순차 결재", "회차·이력"],href:"/lab/backend/groupware",status:"로컬 개발 프로젝트"},
          {name:"생산관리 MES",category:"PRODUCTION OPERATIONS",summary:"생산계획과 자재 예약·투입, 양품·불량 실적을 수량 원장으로 연결합니다.",features:["생산지시", "자재 투입", "양품·불량 실적"],href:"/lab/backend/mes",status:"로컬 개발 프로젝트"},
          {name:"창고관리 WMS",category:"WAREHOUSE OPERATIONS",summary:"입고·적치·피킹·출고와 보관 위치 간 이동을 위치별 재고와 원장으로 연결합니다.",features:["위치별 재고", "입고·출고", "이동 원장"],href:"/lab/backend/wms",status:"개발 검증 완료 · 로컬 데모"},
          {name:"재고·주문 ERP",category:"STOCK & ORDER",summary:"상품과 가격을 관리하고, 입고부터 주문 확정·출고까지 재고의 흐름을 확인합니다.",features:["상품·가격", "재고·주문", "처리 이력"],href:"/lab/backend/erp"},
          {name:"Taskflow · 팀 업무관리",category:"TEAM WORKSPACE",summary:"프로젝트의 업무를 나누고, 보드에서 담당자·기한·진행 상황을 함께 관리합니다.",features:["업무 보드", "담당자·기한", "변경 이력"],href:"/lab/backend/work-management-api"},
        ].map(project=><li key={project.href} className="panel concept-card backend-project-card"><p className="eyebrow lab-label">{project.category}</p><h2>{project.name}</h2><p className="backend-project-summary">{project.summary}</p><ul className="lab-tech-tags" aria-label="주요 기능">{project.features.map(feature=><li key={feature}>{feature}</li>)}</ul><p className="backend-project-status">{project.status??"개발 검증 완료 · 로컬 데모"}</p><Link className="button primary" prefetch={false} href={project.href}>프로젝트 살펴보기 →</Link></li>)}
        {candidates.map((name) => (
          <li key={name} className="panel concept-card candidate-project">
            <p className="eyebrow lab-label">기획 후보</p>
            <h2>{name}</h2>
            <p className="muted">{description}</p>
            <p className="candidate-note">
              구현 기록은 준비되면 이 위치에 표시합니다.
            </p>
          </li>
        ))}
      </ul>
      {frontend && <Pagination {...results} href={pageHref} />}
      {frontend && !projects.length && (
        <p className="panel concept-card muted">
          이 기술로 분류된 프로젝트는 준비 중입니다.
        </p>
      )}
    </section>
  );
}

export const dynamic = "force-dynamic";
