"use client";

import { InviteLink } from "./forms";
import { useActionState, useEffect, useRef, useState } from "react";
import { manageAccess } from "@/server/access/management";
import { useSearchParams } from "next/navigation";

export function ManageForm({
  operation,
  id,
  children,
  label,
  returnRecipient,
  returnInvitation,
}: {
  operation: string;
  id?: string;
  children?: React.ReactNode;
  label: string;
  returnRecipient?: string;
  returnInvitation?: string;
}) {
  const [message, action, pending] = useActionState(manageAccess, "");
  const submitted = useRef(false);
  const search = useSearchParams();
  const [hideIssuedLink, setHideIssuedLink] = useState(false);
  useEffect(() => {
    const clear = () => setHideIssuedLink(true);
    window.addEventListener("portfolio:invitation-invalidated", clear);
    return () => window.removeEventListener("portfolio:invitation-invalidated", clear);
  }, []);
  const [issueContext, setIssueContext] = useState<{
    target: string;
    policy: string;
    duration: string;
  } | null>(null);
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pending) submitted.current = false;
    if (!pending && message) result.current?.focus();
  }, [message, pending]);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (submitted.current) {
          event.preventDefault();
          return;
        }
        submitted.current = true;
        if (["cancel-invite", "delete-invite"].includes(operation))
          window.dispatchEvent(new Event("portfolio:invitation-invalidated"));
        if (operation === "issue") {
          const form = event.currentTarget;
          const data = new FormData(form);
          const selected = (name: string) =>
            form
              .querySelector<HTMLSelectElement>(`select[name="${name}"]`)
              ?.selectedOptions[0]?.textContent?.trim() ?? "확인 필요";
          setIssueContext({
            target: selected("recipient"),
            policy: selected("policy"),
            duration: data.has("days")
              ? `${data.get("days")}일`
              : `${data.get("expiry")} (한국 시간)`,
          });
        }
      }}
      className="access-card"
      aria-busy={pending}
    >
      <input type="hidden" name="operation" value={operation} />
      <input type="hidden" name="returnState" value={["all", "active", "inactive"].includes(search.get("state") ?? "") ? search.get("state")! : "all"} />
      <input type="hidden" name="returnFilterRecipient" value={search.get("recipient") ?? ""} />
      {id && <input type="hidden" name="id" value={id} />}
      {returnRecipient && (
        <input type="hidden" name="returnRecipient" value={returnRecipient} />
      )}
      {returnInvitation && (
        <input type="hidden" name="returnInvitation" value={returnInvitation} />
      )}
      {children}
      <button
        className={operation === "issue" ? "button primary" : "button"}
        disabled={pending || (operation === "issue" && Boolean(message))}
      >
        {pending ? "처리 중…" : label}
      </button>
      {operation === "issue" && message && (
        <p className="muted">
          중복 생성을 막기 위해 이번 발급 제출은 잠갔습니다. 결과를 확인한 뒤{" "}
          <a className="text-link" href="/admin/invitations">
            대상·발급 상태를 새로 조회
          </a>
          하고, 추가 링크는 기존 대상을 선택해 발급해 주세요.
        </p>
      )}
      {message && (
        <div
          ref={result}
          tabIndex={-1}
          className="access-card"
          aria-label="관리 작업 결과"
        >
          {message.startsWith("/invite/") && !hideIssuedLink ? (
            <>
              <p role="status">초대 링크를 생성했습니다.</p>
              {issueContext && (
                <dl className="issued-context">
                  <dt>발급 대상</dt>
                  <dd>{issueContext.target}</dd>
                  <dt>재사용 정책</dt>
                  <dd>{issueContext.policy}</dd>
                  <dt>유효 기간</dt>
                  <dd>{issueContext.duration}</dd>
                </dl>
              )}
              <InviteLink path={message} />
            </>
          ) : (
            <p role="status">{message.startsWith("/invite/") ? "링크 관리 상태가 변경되었습니다. 최신 목록에서 유효 상태를 확인해 주세요." : message}</p>
          )}
        </div>
      )}
    </form>
  );
}
