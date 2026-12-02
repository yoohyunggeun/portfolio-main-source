export type ManagedState = "active" | "revoked" | "expired" | "exhausted" | "blocked" | "unknown";
type Parent = { blocked?: boolean; unknown?: boolean };
export function invitationState(row: { status?: string; cancelled?: unknown; used?: unknown; reusable?: unknown; invite_until: number }, at: number, parent: Parent = {}): ManagedState {
  if (row.cancelled || row.status === "revoked") return "revoked";
  if (!Number.isFinite(row.invite_until)) return "unknown";
  if (row.invite_until <= at || row.status === "expired") return "expired";
  if (row.status === "exhausted" || (row.used && !row.reusable)) return "exhausted";
  if (parent.unknown || (row.status !== undefined && row.status !== "active")) return "unknown";
  return parent.blocked ? "blocked" : "active";
}
export function sessionState(row: { status?: string; ended: unknown; expires: number }, at: number, parent: Parent = {}): ManagedState {
  if (row.ended || row.status === "revoked") return "revoked";
  if (!Number.isFinite(row.expires)) return "unknown";
  if (row.expires <= at || row.status === "expired") return "expired";
  if (parent.unknown || (row.status !== undefined && row.status !== "active")) return "unknown";
  return parent.blocked ? "blocked" : "active";
}
export const invitationStateLabel: Record<ManagedState, string> = { active: "새 열람 시작 가능", revoked: "취소됨", expired: "만료", exhausted: "사용 횟수 소진", blocked: "대상 접근 취소로 시작 차단", unknown: "상태 확인 필요" };
export const sessionStateLabel: Record<ManagedState, string> = { active: "현재 열람 가능", revoked: "종료", expired: "만료", exhausted: "상태 확인 필요", blocked: "대상 접근 취소로 열람 차단", unknown: "상태 확인 필요" };
export function stateCounts(rows: readonly { state: ManagedState }[]) {
  return rows.reduce((counts, row) => { counts[row.state]++; return counts; }, { active: 0, revoked: 0, expired: 0, exhausted: 0, blocked: 0, unknown: 0 });
}
