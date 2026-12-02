import type {DeletionPreview} from "./permanent-deletion-dialog";
import type {MesRecord} from "./mes-contract";
export function normalizeMesDeletion(id:string,detail:{data:MesRecord;etag:string|null},preview:{data:Record<string,unknown>;etag:string|null}):DeletionPreview&{retainedJournalCount:number;retainedResultCount:number}{
 const d=preview.data;if(detail.data.id!==id||d.id!==id||!Number.isSafeInteger(d.version)||d.version!==detail.data.version||detail.etag!=='"v'+d.version+'"'||preview.etag!==null&&preview.etag!==detail.etag)throw Error("preview_changed");
 if(typeof d.canDelete!=="boolean"||d.blockedReason!==null&&typeof d.blockedReason!=="string"||d.canDelete&&d.blockedReason!==null||!d.canDelete&&typeof d.blockedReason!=="string"||d.minimalIdentityRetained!==true)throw Error("unavailable");
 const raw=d.deleteCounts as Record<string,unknown>|undefined,labels={items:"품목 원본",orders:"생산지시 원본",materials:"자재 투입표",events:"변경 이력",balances:"재고 정보"},counts=Object.entries(labels).map(([k,label])=>{if(!Number.isSafeInteger(raw?.[k])||Number(raw?.[k])<0)throw Error("unavailable");return{label,count:Number(raw?.[k])}});
 for(const k of ["retainedJournalCount","retainedResultCount"])if(!Number.isSafeInteger(d[k])||Number(d[k])<0)throw Error("unavailable");const name=detail.data.name??detail.data.reference;if(typeof name!=="string"||!name||name.length>240)throw Error("unavailable");
 return{id,name,etag:detail.etag!,canDelete:d.canDelete,blockedReason:d.blockedReason as string|null,counts,retainedJournalCount:Number(d.retainedJournalCount),retainedResultCount:Number(d.retainedResultCount),retainedMovementCount:Number(d.retainedJournalCount)+Number(d.retainedResultCount)};
}
