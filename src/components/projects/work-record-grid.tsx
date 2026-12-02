import Link from "next/link";
import {
  workRoleLabel,
  type WorkRecord,
} from "@/content/projects/work-records";

export function WorkRecordGrid({
  records,
  featured = false,
  returnTo,
}: {
  records: readonly WorkRecord[];
  featured?: boolean;
  returnTo?: string;
}) {
  return (
    <ul className="concept-grid two record-grid">
      {records.map((record) => (
        <li key={record.id}>
          <Link
            className="panel concept-card record-card"
            href={`/work/${record.slug}${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`}
            prefetch={false}
          >
            <p className="eyebrow lab-label">
              {[
                record.organization,
                ...(featured ? record.roles.slice(0, 1) : record.roles).map(
                  workRoleLabel,
                ),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <h2>{record.title}</h2>
            <p className="muted">{record.summary}</p>
            {featured && <span className="text-link">담당 업무 보기 →</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
