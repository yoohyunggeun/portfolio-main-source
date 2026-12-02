import {productionDemoMode} from "./production-demo-transport";
import "server-only";
import {containerDemoEnabled,containerAppEnabled,demoApiOrigin,applyProductionDomainHeaders} from "./container-runtime";
import {DemoDomainContext,visitorDemoEnabled} from "./demo-spaces";
import {demoRetryAfter} from "@/lib/demo-space";
import {readFile,realpath,stat} from "node:fs/promises";
import path from "node:path";
export const wmsPreviewEnabled=()=>productionDemoMode()?visitorDemoEnabled("wms"):containerDemoEnabled()?containerAppEnabled("wms"):process.env.PORTFOLIO_WMS_API_PREVIEW==="1"&&process.env.PORTFOLIO_ACCESS_URL==="http://127.0.0.1:3501/v1/";
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const label=(v:unknown,n:number)=>typeof v==="string"&&v.trim().length>0&&[...v.trim()].length<=n&&!/[\u0000-\u001f\u007f-\u009f]/.test(v);
const masters=["warehouses","locations","items"],documents=["inbounds","outbounds"],resources=[...masters,...documents],readResources=[...resources,"inventory","journal"];
const scalarKeys=new Set("id code name sku unit version archivedAt createdAt updatedAt canArchive archiveBlockedReason canRestore restoreBlockedReason warehouseId warehouseCode warehouseName locationType type reference stagingLocationId stagingLocationCode stagingLocationName status lineCount totalQuantity itemId itemName locationId locationCode locationName quantity onHand reserved available operationId kind onHandDelta reservedDelta documentId documentType documentDeleted actorId actorName occurredAt note fromStatus toStatus userId displayName organizationId organizationName role expiresAt serverNow canDelete blockedReason retainedJournalCount minimalIdentityRetained deleted deletedLines deletedEvents deletedBalances".split(" "));
const knownErrors=new Set("demo_context_changed demo_access_changed demo_rate_limited demo_quota_exceeded demo_request_busy demo_expired demo_closed demo_capacity demo_unavailable parent_archived item_archived location_archived identifier_conflict assignee_not_member stale_version if_match_required duplicate_line location_type_mismatch stock_limit active_documents document_in_progress already_archived unauthorized forbidden not_found invalid_request archived already_deleted duplicate_code duplicate_sku stock_insufficient invalid_transition idempotency_conflict version_conflict stale outcome_unknown database_unavailable not_archived stock_not_zero active_document_reference historical_document_reference journal_history child_locations active_locations invalid_location_type invalid_location warehouse_mismatch same_location reserved_stock document_not_terminal location_not_empty".split(" "));
export async function callWmsPreview(input:Record<string,unknown>,scope?:DemoDomainContext){
 if(!wmsPreviewEnabled())throw Error("Disabled");if(visitorDemoEnabled("wms")&&!scope)throw Error("Unavailable");
 const action=String(input.action),actor=String(input.actor),resource=String(input.resource??"");
 if(!["session","list","detail","events","preview","create","rename","transition","restore","archive","delete","transfer"].includes(action)||!(scope?["managerA","operatorA","viewerA"]:["managerA","operatorA","viewerA","managerB","expired","revoked"]).includes(actor))throw Error("Invalid");
 if(action!=="session"&&action!=="transfer"&&!(action==="list"?readResources:resources).includes(resource))throw Error("Invalid");
 const headers=new Headers();let route="/api/v1/session",method="GET",body:unknown;
 if(["detail","events","preview","rename","transition","restore","archive","delete"].includes(action)){if(!uuid(input.id))throw Error("Invalid");route="/api/v1/"+resource+"/"+input.id}
 if(action==="list"||action==="events"){
  const q=new URLSearchParams({limit:action==="events"||resource==="journal"?"20":"50"});
  if(input.cursor!==undefined&&input.cursor!==null){if(typeof input.cursor!=="string"||!/^[A-Za-z0-9_.-]{1,600}$/.test(input.cursor))throw Error("Invalid");q.set("cursor",input.cursor)}
  if(action==="list"){
   route="/api/v1/"+resource;
   if(resources.includes(resource)){if(input.archived!==undefined&&typeof input.archived!=="boolean")throw Error("Invalid");q.set("archived",input.archived?"true":"false")}
   for(const key of ["warehouseId","locationId","itemId","documentId"]){if(input[key]!==undefined&&input[key]!==null&&input[key]!==""){if(!uuid(input[key]))throw Error("Invalid");q.set(key,String(input[key]))}}
   if(input.q!==undefined&&input.q!==""){if(!label(input.q,60))throw Error("Invalid");q.set("q",String(input.q).trim())}
  }else route+="/events";
  route+="?"+q;
 }
 if(action==="preview")route+="/deletion-preview";
 if(action==="create"){
  method="POST";route="/api/v1/"+resource;
  if(masters.includes(resource)){
   const code=resource==="items"?"sku":"code";if(typeof input[code]!=="string"||!/^[A-Z][A-Z0-9_-]{1,31}$/.test(String(input[code]))||!label(input.name,120))throw Error("Invalid");
   body={[code]:input[code],name:String(input.name).trim()};
   if(resource==="locations"){if(!uuid(input.warehouseId)||!["RECEIVING","STORAGE","DISPATCH"].includes(String(input.locationType)))throw Error("Invalid");Object.assign(body as object,{warehouseId:input.warehouseId,locationType:input.locationType})}
  }else{
   if(!label(input.reference,80)||!uuid(input.warehouseId)||!uuid(input.stagingLocationId)||!Array.isArray(input.lines)||input.lines.length<1||input.lines.length>20)throw Error("Invalid");
   const seen=new Set<string>();const lines=input.lines.map((v:unknown)=>{const x=v as Record<string,unknown>;if(!x||!uuid(x.itemId)||!uuid(x.locationId)||!Number.isSafeInteger(x.quantity)||Number(x.quantity)<1||Number(x.quantity)>100000)throw Error("Invalid");const key=x.itemId+":"+x.locationId;if(seen.has(key))throw Error("Invalid");seen.add(key);return{itemId:x.itemId,locationId:x.locationId,quantity:Number(x.quantity)}});if(lines.reduce((n,x)=>n+x.quantity,0)>2000000)throw Error("Invalid");
   body={reference:String(input.reference).trim(),warehouseId:input.warehouseId,stagingLocationId:input.stagingLocationId,lines};
  }
 }
 if(action==="rename"){if(!masters.includes(resource)||!label(input.name,120))throw Error("Invalid");method="PATCH";body={name:String(input.name).trim()}}
 if(action==="transition"){if(!documents.includes(resource)||!["RECEIVED","PUTAWAY","ALLOCATED","PICKED","SHIPPED","CANCELLED"].includes(String(input.toStatus)))throw Error("Invalid");method="POST";route+="/transitions";body={toStatus:input.toStatus}}
 if(action==="archive"||action==="restore"){method="POST";route+=action==="restore"?"/restore":"/archive";body={}}
 if(action==="delete")method="DELETE";
 if(action==="transfer"){
  for(const k of ["warehouseId","itemId","fromLocationId","toLocationId"])if(!uuid(input[k]))throw Error("Invalid");
  if(input.fromLocationId===input.toLocationId||!Number.isSafeInteger(input.quantity)||Number(input.quantity)<1||Number(input.quantity)>100000||input.note!==undefined&&input.note!==null&&(typeof input.note!=="string"||[...input.note.trim()].length>200||/[\u0000-\u001f\u007f-\u009f]/.test(input.note)))throw Error("Invalid");
  route="/api/v1/transfers";method="POST";body={warehouseId:input.warehouseId,itemId:input.itemId,fromLocationId:input.fromLocationId,toLocationId:input.toLocationId,quantity:input.quantity,...(input.note!==undefined?{note:input.note}:{})};
 }
 if(method!=="GET"){
  if(!uuid(input.key))throw Error("Invalid");headers.set("Idempotency-Key",input.key);
  if(action!=="create"){if(typeof input.etag!=="string"||!/^"v[1-9][0-9]{0,9}"$/.test(input.etag))throw Error("Invalid");headers.set("If-Match",input.etag)}
  if(body!==undefined)headers.set("Content-Type","application/json");
 }
 const token=scope?scope.token:await(async()=>{const local=await realpath(path.resolve(process.cwd(),"../portfolio-backend-wms/.local"));
 const read=async(p:string)=>{if((await stat(p)).size>32768)throw Error("Unavailable");return JSON.parse(await readFile(p,"utf8"))};
 const current=await read(path.join(local,"current.private.json"));if(typeof current.run!=="string")throw Error("Unavailable");const run=await realpath(current.run);if(!run.startsWith(local+path.sep))throw Error("Unavailable");const file=await realpath(path.join(run,"access.private.json"));if(!file.startsWith(run+path.sep))throw Error("Unavailable");const access=await read(file);if(access.syntheticOnly!==true||access.apiUrl!=="http://127.0.0.1:3420")throw Error("Unavailable");return access.sessions?.[actor];})();if(typeof token!=="string"||!/^[A-Za-z0-9_-]{32,512}$/.test(token))throw Error("Unavailable");headers.set("Authorization","Bearer "+token);applyProductionDomainHeaders(headers,"wms",scope);
 const response=await fetch(demoApiOrigin("wms")+route,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
 const reader=response.body?.getReader(),chunks:Uint8Array[]=[];let size=0;while(reader){const p=await reader.read();if(p.done)break;size+=p.value.length;if(size>524288){await reader.cancel();throw Error("Unavailable")}chunks.push(p.value)}const raw=JSON.parse(Buffer.concat(chunks).toString("utf8")||"{}");
 const cursor=(v:unknown)=>{if(v===null||v===undefined)return null;if(typeof v!=="string"||!/^[A-Za-z0-9_.-]{1,600}$/.test(v))throw Error("Unavailable");return v};
 const safe=(v:unknown,depth=0):Record<string,unknown>=>{
  const row=v&&typeof v==="object"?v as Record<string,unknown>:{},out:Record<string,unknown>={};
  for(const k of scalarKeys){const x=row[k];if(x===null||typeof x==="boolean"||typeof x==="number"&&Number.isSafeInteger(x))out[k]=x;else if(typeof x==="string"){if(x.length>800)throw Error("Unavailable");out[k]=x}}
  if(Array.isArray(row.allowedTransitions)){if(row.allowedTransitions.length>6||!row.allowedTransitions.every(x=>["RECEIVED","PUTAWAY","ALLOCATED","PICKED","SHIPPED","CANCELLED"].includes(String(x))))throw Error("Unavailable");out.allowedTransitions=row.allowedTransitions}
  if(row.deleteCounts&&typeof row.deleteCounts==="object"){const x=row.deleteCounts as Record<string,unknown>,counts:Record<string,number>={};for(const k of ["masters","documents","lines","events","balances"]){if(!Number.isSafeInteger(x[k])||Number(x[k])<0)throw Error("Unavailable");counts[k]=Number(x[k])}out.deleteCounts=counts}
  if(depth===0){if(Array.isArray(row.lines)){if(row.lines.length>20)throw Error("Unavailable");out.lines=row.lines.map(x=>safe(x,1))}if(Object.hasOwn(row,"eventsNextCursor"))out.eventsNextCursor=cursor(row.eventsNextCursor)}
  return out;
 };
 const backendCode=typeof raw.error?.code==="string"?raw.error.code:"";const error=knownErrors.has(backendCode)?backendCode:({400:"invalid_request",401:"unauthorized",403:"forbidden",404:"not_found",409:"state_conflict",410:"already_deleted",412:"stale",428:"version_required",503:"database_unavailable"} as Record<number,string>)[response.status]??"api_rejected";
 if(response.ok&&(action==="list"||action==="events")&&!Array.isArray(raw.items))throw Error("Unavailable");
 if(response.ok&&action==="list"&&resource==="inventory")for(const row of raw.items){for(const key of ["warehouseId","locationId","itemId"])if(!uuid(row[key]))throw Error("Unavailable");for(const key of ["warehouseCode","locationCode","locationName","sku","itemName"])if(typeof row[key]!=="string"||!row[key])throw Error("Unavailable");for(const key of ["onHand","reserved","available","version"])if(!Number.isSafeInteger(row[key])||row[key]<0)throw Error("Unavailable");if(row.available!==row.onHand-row.reserved)throw Error("Unavailable")}
 let data:Record<string,unknown>;
 if(!response.ok)data={error};else if(Array.isArray(raw.items)){if(raw.items.length>50)throw Error("Unavailable");data={items:raw.items.map((x:unknown)=>safe(x)),nextCursor:cursor(raw.nextCursor)}}else data=safe(raw);
 return{status:response.status,...(response.status===429?{retryAfterSeconds:demoRetryAfter(response.headers.get("retry-after"))}:{}),etag:/^"v[1-9][0-9]*"$/.test(response.headers.get("etag")??"")?response.headers.get("etag"):null,data};
}
