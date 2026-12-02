import Link from "next/link";
import type { ReactNode } from "react";
import { CompanyGroups } from "./company-groups";
import { stateCounts, type ManagedState } from "./managed-state";
export type GroupedAccessRow = { id: string; recipientId?: string; company: string; email?: string | null; application?: string | null; created?: number; state: ManagedState; node: ReactNode };
export function GroupedAccessList({ rows, state, href, openGroupId, kind }: {
  rows: GroupedAccessRow[]; state: string; href: (state: string) => string; openGroupId?: string; kind: "invitation" | "session";
}) {
  const selected = ["inactive", "active"].includes(state) ? state : "all";
  const unit = kind === "invitation" ? "초대 링크" : "열람 세션";
  const positive = kind === "invitation" ? "새 열람 시작 가능" : "현재 열람 가능";
  const negative = kind === "invitation" ? "시작 불가·확인 필요" : "종료·차단·확인 필요";
  const matches = (row: GroupedAccessRow) => selected === "all" || (selected === "active") === (row.state === "active");
  const groups = new Map<string, GroupedAccessRow[]>();
  for (const row of rows) { const key = row.recipientId ?? `unlinked:${row.id}`; groups.set(key, [...(groups.get(key) ?? []), row]); }
  const visible = [...groups.entries()].filter(([, items]) => items.some(matches));
  return <div className="access-card">
    <nav className="concept-tabs admin-state-tabs" aria-label="관리 항목 상태 필터">
      {[["all", "전체"], ["active", kind === "invitation" ? "시작 가능" : "열람 가능"], ["inactive", negative]].map(([key, label]) => <Link key={key} href={href(key)} aria-current={selected === key ? "page" : undefined}>{label}</Link>)}
    </nav>
    <p className="muted" role="status">{unit} 전체 {rows.length}개 · 현재 필터 {rows.filter(matches).length}개</p>
    <p className="muted">회사는 표시용으로만 묶습니다. 이메일·지원 건·대상 키를 확인하세요. 숫자는 {kind === "invitation" ? "링크" : "발급된 세션 기록"} 수이며 사람 수나 현재 접속자 수가 아닙니다.</p>
    {!visible.length && <p className="panel concept-card">{rows.length === 0 ? `남아 있는 ${unit} 기록이 없습니다.` : "이 상태에 해당하는 기록이 없습니다."}</p>}
    <CompanyGroups rows={visible.map(([id, items]) => ({ id, company: items[0].company, items }))} countLabel="대상 묶음" created={row => row.items[0].created ?? 0} render={({ id, items }) => {
      const count = stateCounts(items);
      return <details key={id} open={openGroupId === id} className="panel concept-card access-card recipient-access-group">
        <summary><strong>{items[0].company}</strong><span>{items[0].email || "이메일 미등록"} · {items[0].application || "지원 건 미등록"}</span><small>{items[0].recipientId ? `대상 ${items[0].recipientId.slice(0, 8)}` : "대상 연결 확인 필요"}</small>
          <span>{unit} 전체 {items.length}개 · {positive} {count.active}개</span>
          <span>{kind === "invitation" ? "취소" : "종료"} {count.revoked}개 · 만료 {count.expired}개{kind === "invitation" && ` · 사용 횟수 소진 ${count.exhausted}개`} · 대상 차단 {count.blocked}개 · 상태 확인 필요 {count.unknown}개</span>
        </summary>
        <ul className="access-card">{items.filter(matches).map(row => <li key={row.id}>{row.node}</li>)}</ul>
      </details>;
    }} />
  </div>;
}
