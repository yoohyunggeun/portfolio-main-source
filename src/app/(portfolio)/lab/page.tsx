import { canReadProjects } from "@/server/access/session";
import { ProjectLock } from "@/components/access/project-lock";
import Link from "next/link";
import { labAreas } from "@/content/projects/lab-areas";
import { personalProjects } from "@/content/projects/personal";

export const metadata = { title: "개인 프로젝트" };

export default async function Lab() {
  if (!(await canReadProjects())) return <ProjectLock />;
  return (
    <section className="page-section">
      <h1>개인 프로젝트</h1>
      <p className="lede">
        화면 인터랙션, API, 데이터베이스, 서버 운영, AI 기능을 분야별로 살펴볼 수 있습니다.
      </p>
      <div className="concept-grid two lab-intro">
        {labAreas.map(
          ({ slug, title, description, summary, examples, status }) => (
            <Link
              prefetch={false}
              key={slug}
              href={`/lab/${slug}`}
              className="panel concept-card"
            >
              <p className="eyebrow lab-label">{title}</p>
              <h2>{description}</h2>
              <p className="muted">{summary}</p>
              <p>{examples}</p>
              <div className="lab-card-footer">
                <span className="lab-card-status">
                  {slug === "frontend"
                    ? `구현 프로젝트 ${personalProjects.length}개`
                    : slug === "backend"
                      ? "로컬 개발 · 운영 미반영"
                      : slug === "database" ? "6개 프로젝트 · 71개 테이블"
                      : status}
                </span>
                <span className={`button ${slug === "frontend" || slug === "backend" || slug === "database" ? "primary" : "secondary"}`}>
                  {slug === "frontend" ? "Frontend 프로젝트" : slug === "backend" ? "Backend 프로젝트" : slug === "database" ? "DB 설계 살펴보기" : "기획 내용 보기"} →
                </span>
              </div>
            </Link>
          ),
        )}
      </div>
    </section>
  );
}

export const dynamic = "force-dynamic";
