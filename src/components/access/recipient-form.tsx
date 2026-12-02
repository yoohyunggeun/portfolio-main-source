"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { manageRecipient } from "@/server/access/recipients";

type Recipient = { id: string; email?: string; company: string; application: string; contact: string; posting: string; memo: string };

export function RecipientForm({ recipient, remote }: { recipient?: Recipient; remote?: boolean }) {
  const [message, action, pending] = useActionState(manageRecipient, "");
  const [fields, setFields] = useState(() => ({ company: recipient?.company ?? "", email: recipient?.email ?? "", application: recipient?.application ?? "", contact: recipient?.contact ?? "", posting: recipient?.posting ?? "", memo: recipient?.memo ?? "" }));
  function change(name: keyof typeof fields, value: string) { setFields(current => ({ ...current, [name]: value })); }
  return <form action={action} className="access-card">
    <input type="hidden" name="operation" value={recipient ? "edit" : "register"} />
    {recipient && <input type="hidden" name="id" value={recipient.id} />}
    <label>회사명<input name="company" value={fields.company} onChange={event => change("company", event.target.value)} required maxLength={100} /></label>
    {remote && <label>수신 이메일<input name="email" type="email" value={fields.email} onChange={event => change("email", event.target.value)} required={!recipient} maxLength={254} /></label>}
    <label>지원 건<input name="application" value={fields.application} onChange={event => change("application", event.target.value)} required={!remote} maxLength={120} /></label>
    <p className="muted">회사·수신 이메일·지원 건이 같으면 기존 대상을 재사용합니다. 다른 지원 건은 실제 이름으로 구분하세요.</p>
    {(!remote || recipient) && <>
    <label>담당자<input name="contact" value={fields.contact} onChange={event => change("contact", event.target.value)} maxLength={120} /></label>
    <label>지원 공고 URL<input name="posting" type="url" value={fields.posting} onChange={event => change("posting", event.target.value)} maxLength={500} /></label>
    <label>메모<textarea name="memo" value={fields.memo} onChange={event => change("memo", event.target.value)} maxLength={1000} /></label>
    </>}
    <button className="button primary" disabled={pending}>{pending ? "저장 중…" : recipient ? "대상 정보 저장" : "대상 등록"}</button>
    {message.startsWith("duplicate:") ? <p role="alert">동일한 회사·이메일·지원 건의 대상이 이미 있습니다. <Link href={`/admin/recipients/${message.slice(10)}`} className="text-link">기존 대상 확인 →</Link></p> : message && <p role="status">{message}</p>}
  </form>;
}

export function RevokeRecipient({ id }: { id: string }) {
  const [message, action, pending] = useActionState(manageRecipient, "");
  return <details className="access-card">
    <summary>대상 전체 접근 취소</summary>
    <form action={action} className="access-card">
      <input type="hidden" name="operation" value="revoke" /><input type="hidden" name="id" value={id} />
      <p className="muted">이 대상의 모든 초대 링크와 유효 세션을 취소합니다.</p>
      <button className="button" disabled={pending}>전체 취소 적용</button>
      {message && <p role="status">{message}</p>}
    </form>
  </details>;
}
