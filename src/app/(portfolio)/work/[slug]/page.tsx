import { accessSession, canReadProjects } from "@/server/access/session";
import { ProjectLock } from "@/components/access/project-lock";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findWorkRecord, workRoleLabel } from "@/content/projects/work-records";
import { workListReturn } from "@/content/projects/work-list-return";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ returnTo?: string | string[] }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: (await canReadProjects())
      ? (await findWorkRecord(slug, false))?.title
      : "프로젝트 열람 안내",
    robots: { index: false, follow: false },
  };
}

export default async function ProjectPage({ params, searchParams }: Props) {
  if (!(await canReadProjects())) return <ProjectLock />;
  const { slug } = await params;
  const admin = (await accessSession()).role === "admin";
  const project = await findWorkRecord(slug, admin);
  if (!project) notFound();
  const returnHref = workListReturn((await searchParams).returnTo, project.id);


  return (
    <article className="page-section career-detail">
      <h1>{project.title}</h1>
      <p className="lede">
        {[project.organization, ...project.roles.map(workRoleLabel)]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <Link prefetch={false} href={returnHref} className="button">
        ← 전체 실무 기록
      </Link>
      <p className="career-context">{project.context}</p>
      <section className="career-section" aria-labelledby="career-duty-title">
        <h2 id="career-duty-title">담당 업무</h2>
        <div className="career-prose">
          {project.task.split(/(?<=다\.)\s+/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>
      <dl className="career-facts">
        <div><dt>업무 흐름</dt><dd>{project.flow}</dd></div>
        <div><dt>기술·적용</dt><dd>{project.tools}</dd></div>
      </dl>
      {project.troubleshooting.length > 0 && (
        <section className="career-section work-career-cases" aria-labelledby="career-cases-title">
          <h2 id="career-cases-title">{project.troubleshooting.every((item) => item.draft) ? "문제 해결 접근" : "문제와 해결 과정"}</h2>
          <ol className="career-case-list">
            {project.troubleshooting.map((item, index) => (
              <li key={item.title}>
                <h3><span className="career-case-number">{String(index + 1).padStart(2, "0")}</span>{item.title}</h3>
                <dl>
                  <div><dt>{item.draft ? "상황" : "문제"}</dt><dd>{item.draft ? item.problem.replaceAll("했습니다", "합니다") : item.problem}</dd></div>
                  <div><dt>{item.draft ? "접근" : "조치"}</dt><dd>{item.draft ? item.action.replaceAll("했습니다", "합니다") : item.action}</dd></div>
                </dl>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}

export const dynamic = "force-dynamic";

