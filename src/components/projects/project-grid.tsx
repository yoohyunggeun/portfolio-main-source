import Link from "next/link";
import type { ProfessionalProject } from "@/types/project";

const specialties = [
  "JAVA & INTEGRATION",
  "DEVELOPMENT & MIGRATION",
  "CLOUD & PLATFORM",
  "DOCUMENT API",
];

export function ProjectGrid({
  projects,
  variant = "summary",
}: {
  projects: readonly ProfessionalProject[];
  variant?: "summary" | "featured" | "list";
}) {
  return (
    <ul
      className={`project-grid project-grid--${variant} grid gap-3 ${variant === "list" ? "" : "sm:grid-cols-2"}`}
    >
      {projects.map((project, index) => (
        <li key={project.slug}>
          <Link
            prefetch={false}
            className="project-card panel"
            href={`/work/${project.slug}`}
          >
            <div className="project-card-copy">
              {variant === "featured" && (
                <p className="eyebrow">{specialties[index]}</p>
              )}
              {variant === "list" && (
                <span className="project-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              )}
              <div>
                <strong>
                  {variant === "summary"
                    ? (project.summary?.title ?? project.title)
                    : `${project.client} / ${project.title}`}
                </strong>
                <span className="muted">
                  {variant === "summary"
                    ? (project.summary?.description ?? project.role)
                    : project.role}
                </span>
              </div>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
