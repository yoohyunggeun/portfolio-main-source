import type {DeletionPreview} from "./permanent-deletion-dialog";
import type {WmsRecord} from "./wms-contract";
export function normalizeWmsDeletion(expectedId:string,detail:{data:WmsRecord;etag:string|null},preview:{data:Record<string,unknown>;etag:string|null}):DeletionPreview{
 const d=preview.data;
 if(detail.data.id!==expectedId||d.id!==expectedId||!Number.isSafeInteger(d.version)||d.version!==detail.data.version||detail.etag!=='"v'+d.version+'"'||preview.etag!==null&&preview.etag!==detail.etag)throw Error("preview_changed");
 if(typeof d.canDelete!=="boolean"||d.blockedReason!==null&&typeof d.blockedReason!=="string"||d.canDelete&&d.blockedReason!==null||!d.canDelete&&typeof d.blockedReason!=="string"||d.minimalIdentityRetained!==true)throw Error("unavailable");
 const labels={masters:"마스터 원본",documents:"입출고 원본",lines:"문서 명세",events:"변경 이력",balances:"재고 정보"},raw=d.deleteCounts as Record<string,unknown>|undefined;
 const counts=Object.entries(labels).map(([key,label])=>{const n=raw?.[key];if(!Number.isSafeInteger(n)||Number(n)<0)throw Error("unavailable");return{label,count:Number(n)}});
 if(!Number.isSafeInteger(d.retainedJournalCount)||Number(d.retainedJournalCount)<0)throw Error("unavailable");
 const name=detail.data.name??detail.data.reference;if(typeof name!=="string"||!name||name.length>240)throw Error("unavailable");
 return{id:expectedId,name,etag:detail.etag!,canDelete:d.canDelete,blockedReason:d.blockedReason as string|null,counts,retainedMovementCount:Number(d.retainedJournalCount)};
}
