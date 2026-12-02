import Link from "next/link";
import { ManageForm } from "./management";
import { formatKst } from "@/server/access/time";
import { sessionState, sessionStateLabel, stateCounts } from "./managed-state";
type LinkedSession = {
  status?: string;
  id: string;
  started: number;
  recent: number;
  expires: number;
  ended: number | null;
};
export function InvitationSessions({
  invitationId,
  recipientId,
  rows,
  at,
  parentBlocked,
  parentUnknown,
}: {
  invitationId: string;
  recipientId?: string;
  rows: LinkedSession[];
  at: number;
  parentBlocked?: boolean;
  parentUnknown?: boolean;
}) {
  const state = (row: LinkedSession) => sessionState(row, at, { blocked: parentBlocked, unknown: parentUnknown });
  const count = stateCounts(rows.map(row => ({ state: state(row) })));
  const query = new URLSearchParams({
    state: "all",
    invitation: invitationId,
    ...(recipientId ? { recipient: recipientId } : {}),
  });
  return (
    <section
      className="access-card invitation-sessions"
      aria-label="이 링크의 연결 세션"
    >
      <h3>이 링크로 발급된 열람 세션 · 전체 {rows.length}개</h3>
      <p className="muted">
        현재 열람 가능 {count.active}개 · 종료·만료 {count.revoked + count.expired}개 · 대상 차단 {count.blocked}개 · 상태 확인 필요 {count.unknown}개
      </p>
      {rows.length > 0 ? (
        <>
          <p role="status">
            링크를 삭제하려면 연결된 세션 기록을 먼저 각각 정리해야 합니다. 링크
            취소만으로 이미 발급된 활성 세션이 종료되지는 않습니다.
          </p>
          <Link className="text-link" href={`/admin/sessions?${query}`}>
            연결된 세션만 따로 보기 →
          </Link>
          <ol className="access-card">
            {rows.map((row) => {
              const currentState = state(row);
              const current = sessionStateLabel[currentState];
              return (
                <li
                  key={row.id}
                  className="panel concept-card access-card linked-session"
                  data-linked-session-id={row.id}
                >
                  <h4>
                    세션 {row.id.slice(0, 8)} · {current}
                  </h4>
                  <dl>
                    <dt>최초 접속</dt>
                    <dd>{formatKst(row.started)}</dd>
                    <dt>최근 요청</dt>
                    <dd>{formatKst(row.recent)}</dd>
                    <dt>만료 (KST)</dt>
                    <dd>
                      {Number.isFinite(row.expires)
                        ? formatKst(row.expires)
                        : "확인 필요"}
                    </dd>
                  </dl>
                  {currentState === "active" ? (
                    <ManageForm
                      operation="end-session"
                      id={row.id}
                      returnRecipient={recipientId}
                      returnInvitation={invitationId}
                      label="이 세션 종료"
                    />
                  ) : Number.isFinite(row.expires) && (row.ended || row.expires <= at) ? (
                    <ManageForm
                      operation="delete-session"
                      id={row.id}
                      returnRecipient={recipientId}
                      returnInvitation={invitationId}
                      label="이 종료 세션 영구 삭제"
                    >
                      <label>
                        <input
                          type="checkbox"
                          name="confirmDeletion"
                          required
                        />{" "}
                        세션 {row.id.slice(0, 8)} 기록의 영구 삭제를 확인합니다
                      </label>
                    </ManageForm>
                  ) : (
                    <p>종료·만료 또는 정확한 시각이 확인되지 않아 삭제할 수 없습니다.</p>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <p>이 링크로 발급되어 남아 있는 세션 기록이 없습니다. 과거에 사용한 적이 없다는 뜻은 아닙니다.</p>
      )}
    </section>
  );
}
