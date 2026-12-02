export type ApprovalVerification={documentId:string;revision:number|null;status:"VERIFIED"|"MISMATCH"|"UNREGISTERED"|"NOT_APPROVED";verificationId:string|null;schemaVersion:number|null;algorithm:string|null;digest:string|null;approvedDocumentVersion:number|null;registeredAt:string|null;reason:"CONTENT_CHANGED"|"INVALID_APPROVAL_STATE"|"UNSUPPORTED_METADATA"|null;notice:string};
export const verificationLabels={VERIFIED:"등록 지문과 일치",MISMATCH:"등록 지문과 불일치",UNREGISTERED:"등록 지문 없음",NOT_APPROVED:"승인 완료 회차가 아님"};
export const verificationReasons={CONTENT_CHANGED:"등록 당시의 승인 내용과 현재 승인 기록이 다릅니다.",INVALID_APPROVAL_STATE:"등록 당시의 승인 상태와 현재 기록이 다릅니다.",UNSUPPORTED_METADATA:"등록된 검증 정보의 형식을 지원하지 않아 일치로 판단하지 않습니다."};
export const gwDemoNotice="합성 계정으로 작동하는 시연 문서이며 실제 본인확인·전자서명 인증은 제공하지 않습니다.";
export const gwFingerprintNotice="등록 지문 대조는 서버의 승인 기록을 비교합니다. 다운로드한 PDF 파일의 수정 여부나 파일 서명을 검사하지 않습니다.";
export function normalizeApprovalVerification(value:unknown,documentId:string,revision:number|null):ApprovalVerification{
 const v=value as Record<string,unknown>|null,uuid=(x:unknown)=>typeof x==="string"&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x),text=(x:unknown,max:number)=>typeof x==="string"&&[...x].length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(x);
 const keys=["documentId","revision","status","verificationId","schemaVersion","algorithm","digest","approvedDocumentVersion","registeredAt","reason","notice"];
 if(!v||Array.isArray(v)||!keys.every(k=>Object.hasOwn(v,k))||!uuid(v.documentId)||v.documentId!==documentId||v.revision!==revision||revision!==null&&(!Number.isSafeInteger(revision)||revision<1)||typeof v.status!=="string"||!Object.hasOwn(verificationLabels,v.status)||!text(v.notice,2000))throw Error("Unavailable");
 const registered=v.status==="VERIFIED"||v.status==="MISMATCH";
 if(!registered){if(["verificationId","schemaVersion","algorithm","digest","approvedDocumentVersion","registeredAt","reason"].some(k=>v[k]!==null))throw Error("Unavailable");if(v.status==="UNREGISTERED"&&revision===null)throw Error("Unavailable")}
 else {if(revision===null||!uuid(v.verificationId)||!Number.isSafeInteger(v.approvedDocumentVersion)||Number(v.approvedDocumentVersion)<1||typeof v.registeredAt!=="string"||!/Z$/.test(v.registeredAt)||!Number.isFinite(Date.parse(v.registeredAt)))throw Error("Unavailable");
  if(v.status==="VERIFIED"){if(v.schemaVersion!==1||v.algorithm!=="SHA-256"||typeof v.digest!=="string"||!/^[0-9a-f]{64}$/.test(v.digest)||v.reason!==null)throw Error("Unavailable")}
  else if(typeof v.reason!=="string"||!["CONTENT_CHANGED","INVALID_APPROVAL_STATE","UNSUPPORTED_METADATA"].includes(String(v.reason))||!Number.isSafeInteger(v.schemaVersion)||Number(v.schemaVersion)<1||typeof v.algorithm!=="string"||!/^[\x20-\x7e]{0,12}$/.test(v.algorithm)||typeof v.digest!=="string"||!/^[\x20-\x7e]{0,64}$/.test(v.digest))throw Error("Unavailable");
 }
 return Object.fromEntries(keys.map(k=>[k,v[k]])) as ApprovalVerification;
}
