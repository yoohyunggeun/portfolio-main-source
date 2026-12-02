"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";

export type ErrorKind = "not-found" | "forbidden" | "expired" | "unavailable" | "unexpected";
const messages = {
  "not-found": ["페이지를 찾을 수 없습니다", "주소가 변경되었거나 존재하지 않는 페이지입니다. 주소를 확인하거나 공개 페이지로 이동해 주세요."],
  forbidden: ["이 자료를 열람할 수 없습니다", "현재 초대에서 허용된 범위를 확인해 주세요. 권한이 없는 자료는 표시하지 않습니다."],
  expired: ["열람 시간이 종료되었습니다", "확인된 열람 시간이 지났습니다. 현재 상태를 확인하고 필요한 경우 다시 열람을 요청해 주세요."],
  unavailable: ["지금은 열람 상태를 확인할 수 없습니다", "현재 열람 권한을 확인할 수 없어 자료를 표시하지 않았습니다. 잠시 후 다시 확인해 주세요."],
  unexpected: ["화면을 불러오지 못했습니다", "작업의 완료 여부를 먼저 확인해 주세요. 같은 작업을 반복 제출하지 않고 읽기 화면을 다시 확인할 수 있습니다."],
} as const;
export function ErrorState({ kind, retry = false, reset }: { kind: ErrorKind; retry?: boolean; reset?: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null), id = useId(), router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, copy] = messages[kind];
  useEffect(() => { heading.current?.focus(); }, [kind]);
  return <section className="page-section access-shell error-state" aria-labelledby={id}>
    <div className="panel concept-card access-card">
      <p className="eyebrow">PAGE NOTICE</p>
      <h1 id={id} ref={heading} tabIndex={-1}>{title}</h1><p>{copy}</p>
      <div className="actions">
        {retry && <button type="button" className="button primary" disabled={pending} onClick={() => startTransition(() => { router.refresh(); reset?.(); })}>{pending ? "다시 확인 중…" : "읽기 화면 다시 확인"}</button>}
        {(kind === "forbidden" || kind === "expired") && <Link className="button primary" href="/access/status" prefetch={false}>열람 상태 확인</Link>}
        <Link className="button" href="/experience">공개 경력 보기</Link><Link className="button" href="/">홈으로 이동</Link>
      </div>
    </div>
  </section>;
}

