import {productionDemoMode} from "./production-demo-transport";
import "server-only";
import {containerDemoEnabled,containerAppEnabled,demoApiOrigin,applyProductionDomainHeaders} from "./container-runtime";
import {DemoDomainContext,visitorDemoEnabled} from "./demo-spaces";
import {demoRetryAfter} from "@/lib/demo-space";
import {normalizeCmmsInspectionReport} from "@/components/projects/cmms-inspection-report";
import {readFile,realpath,stat} from "node:fs/promises";
import path from "node:path";
export const cmmsPreviewEnabled=()=>productionDemoMode()?visitorDemoEnabled("cmms"):containerDemoEnabled()?containerAppEnabled("cmms"):process.env.PORTFOLIO_CMMS_API_PREVIEW==="1"&&process.env.PORTFOLIO_ACCESS_URL==="http://127.0.0.1:3501/v1/";
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const text=(v:unknown,max:number,multiline=false)=>typeof v==="string"&&v.trim().length>0&&[...v.trim()].length<=max&&!(multiline?/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/:/[\u0000-\u001f\u007f-\u009f]/).test(v);
const integer=(v:unknown,min:number,max:number)=>Number.isSafeInteger(v)&&Number(v)>=min&&Number(v)<=max;
const resources=["assets","work-orders","inspections"];
const roles=["managerA","technicianA","technicianB","requesterA","viewerA","managerB","expired","revoked"];
const priorities=["LOW","NORMAL","HIGH","URGENT"];
const states=["REPORTED","ASSIGNED","IN_PROGRESS","COMPLETED","CANCELLED","SCHEDULED"];
const date=(v:unknown)=>typeof v==="string"&&/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
const scalarKeys=new Set("id code name location responsibleUserId responsibleName status openWorkCount scheduledInspectionCount version archivedAt createdAt updatedAt canEdit canArchive archiveBlockedReason canRestore restoreBlockedReason userId displayName organizationId organizationName role expiresAt serverNow serverToday assetId assetCode assetName title priority reporterId reporterName assigneeId assigneeName startedAt completedAt canAssign canStart canComplete canCancel symptom result cancelReason scheduledDate checklistCount passCount failCount summary position label outcome note kind actorId actorName fromStatus toStatus occurredAt resourceType canDelete blockedReason retainedCompletionFactCount minimalIdentityRetained deleted deletedResources deletedChecklistItems deletedEvents deletedInspectionSnapshots locationSource snapshotCapturedAt resourceId totalChecks resourceDeleted".split(" "));
const errors=new Set("demo_context_changed demo_access_changed demo_rate_limited demo_quota_exceeded demo_request_busy demo_expired demo_closed demo_capacity demo_unavailable report_version_changed invalid_input unauthorized forbidden not_assignee not_found stale_version if_match_required resource_in_progress invalid_transition asset_archived open_work scheduled_inspection resource_reference historical_reference not_archived already_archived participant_inactive archived identifier_conflict duplicate_code idempotency_conflict outcome_unknown database_unavailable already_deleted".split(" "));
export async function callCmmsPreview(input:Record<string,unknown>,scope?:DemoDomainContext){
 if(!cmmsPreviewEnabled())throw Error("Disabled");if(visitorDemoEnabled("cmms")&&!scope)throw Error("Unavailable");
 const {action,resource,actor}=input;
 if(typeof action!=="string"||typeof actor!=="string"||!(scope?roles.slice(0,5):roles).includes(actor)||!["session","users","list","detail","events","preview","report","create","patch","assign","start","complete","cancel","archive","restore","delete"].includes(action))throw Error("Invalid");
 if(!["session","users"].includes(action)&&(typeof resource!=="string"||!(action==="list"?[...resources,"completion-facts"]:resources).includes(resource)))throw Error("Invalid");
 let route="/api/v1/"+(action==="session"?"session":action==="users"?"users":resource),method="GET",body:unknown;const headers=new Headers();
 if(!["session","users","list","create"].includes(action)){if(!uuid(input.id))throw Error("Invalid");route+="/"+input.id}
 if(action==="list"||action==="events"){
  const q=new URLSearchParams({limit:"20"});
  if(input.cursor!==undefined&&input.cursor!==null){if(typeof input.cursor!=="string"||!/^[A-Za-z0-9_.-]{1,600}$/.test(input.cursor))throw Error("Invalid");q.set("cursor",input.cursor)}
  if(action==="events")route+="/events";else{
   if(resource!=="completion-facts"){if(input.archived!==undefined&&typeof input.archived!=="boolean")throw Error("Invalid");q.set("archived",input.archived?"true":"false");if(input.q!==undefined&&input.q!==""){if(!text(input.q,60))throw Error("Invalid");q.set("q",String(input.q).trim())}}
   if(input.scheduledMonth!==undefined&&input.scheduledMonth!==""){if(resource!=="inspections"||typeof input.scheduledMonth!=="string"||!/^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/.test(input.scheduledMonth))throw Error("Invalid");q.set("scheduledMonth",input.scheduledMonth)}
   if(input.location!==undefined&&input.location!==""){if(resource!=="inspections"||!text(input.location,120))throw Error("Invalid");q.set("location",String(input.location).trim())}
   if(input.status){if(!["work-orders","inspections"].includes(String(resource))||typeof input.status!=="string"||!states.includes(input.status))throw Error("Invalid");q.set("status",input.status)}
   if(input.priority){if(resource!=="work-orders"||typeof input.priority!=="string"||!priorities.includes(input.priority))throw Error("Invalid");q.set("priority",input.priority)}
   for(const k of ["assetId","resourceId"]){if(input[k]){if(!uuid(input[k])||k==="resourceId"&&resource!=="completion-facts")throw Error("Invalid");q.set(k,String(input[k]))}}
   if(input.kind){if(resource!=="completion-facts"||typeof input.kind!=="string"||!["WORK_ORDER","INSPECTION"].includes(input.kind))throw Error("Invalid");q.set("kind",String(input.kind))}
  }route+="?"+q;
 }
 if(action==="report"){if(resource!=="inspections"||!integer(input.expectedVersion,1,1000000000))throw Error("Invalid");route+="/report?expectedVersion="+input.expectedVersion}
 if(action==="preview")route+="/deletion-preview";
 const requireText=(key:string,max:number,multi=false)=>{if(!text(input[key],max,multi))throw Error("Invalid");return String(input[key]).trim()};
 const user=(key:string)=>{if(!uuid(input[key]))throw Error("Invalid");return input[key]};
 const checks=()=>{if(!Array.isArray(input.checklist)||!input.checklist.length||input.checklist.length>20)throw Error("Invalid");const seen=new Set<string>();return input.checklist.map((x,i)=>{if(!x||x.position!==i+1||!text(x.label,120)||seen.has(x.label.trim()))throw Error("Invalid");seen.add(x.label.trim());return{position:i+1,label:x.label.trim()}})};
 if(action==="create"||action==="patch"){
  method=action==="create"?"POST":"PATCH";const next:Record<string,unknown>={};
  const include=(key:string)=>action==="create"||Object.hasOwn(input,key);
  if(resource==="assets"){
   if(action==="create"){if(typeof input.code!=="string"||!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(input.code))throw Error("Invalid");next.code=input.code}
   for(const k of ["name","location"])if(include(k))next[k]=requireText(k,120);if(include("responsibleUserId"))next.responsibleUserId=user("responsibleUserId");
  }else{
   if(action==="create")next.assetId=user("assetId");if(include("title"))next.title=requireText("title",120);
   if(resource==="work-orders"){if(include("symptom"))next.symptom=requireText("symptom",2000,true);if(include("priority")){if(typeof input.priority!=="string"||!priorities.includes(input.priority))throw Error("Invalid");next.priority=input.priority}}
   else{if(include("scheduledDate")){if(!date(input.scheduledDate))throw Error("Invalid");next.scheduledDate=input.scheduledDate}if(include("assigneeId"))next.assigneeId=user("assigneeId");if(include("checklist"))next.checklist=checks()}
  }if(!Object.keys(next).length)throw Error("Invalid");body=next;
 }
 if(["assign","start","complete","cancel"].includes(action)){
  if(resource==="assets"||resource==="inspections"&&["assign","start"].includes(action))throw Error("Invalid");method="POST";route+="/"+action;body={};
  if(action==="assign")body={assigneeId:user("assigneeId")};
  if(action==="cancel")body={reason:requireText("reason",500,true)};
  if(action==="complete"){
   if(resource==="work-orders")body={result:requireText("result",2000,true)};
   else{if(!Array.isArray(input.results)||!input.results.length||input.results.length>20)throw Error("Invalid");const seen=new Set();body={summary:requireText("summary",2000,true),results:input.results.map(x=>{if(!x||!integer(x.position,1,20)||seen.has(x.position)||!["PASS","FAIL"].includes(x.outcome)||x.outcome==="FAIL"&&!text(x.note,500,true)||x.note!==undefined&&x.note!==null&&x.note!==""&&!text(x.note,500,true))throw Error("Invalid");seen.add(x.position);return{position:x.position,outcome:x.outcome,note:typeof x.note==="string"&&x.note.trim()?x.note.trim():null}})}}
  }
 }
 if(action==="archive"||action==="restore"){method="POST";route+="/"+action;body={}}
 if(action==="delete")method="DELETE";
 if(method!=="GET"){if(!uuid(input.key))throw Error("Invalid");headers.set("Idempotency-Key",input.key);if(action!=="create"){if(typeof input.etag!=="string"||!/^"v[1-9][0-9]{0,9}"$/.test(input.etag))throw Error("Invalid");headers.set("If-Match",input.etag)}if(body!==undefined)headers.set("Content-Type","application/json")}
 const token=scope?scope.token:await(async()=>{const local=await realpath(path.resolve(process.cwd(),"../portfolio-backend-cmms/.local"));
 const read=async(p:string)=>{if((await stat(p)).size>32768)throw Error("Unavailable");return JSON.parse(await readFile(p,"utf8"))};
 const current=await read(path.join(local,"current.private.json"));if(typeof current.run!=="string")throw Error("Unavailable");const run=await realpath(current.run);if(!run.startsWith(local+path.sep))throw Error("Unavailable");const file=await realpath(path.join(run,"access.private.json"));if(!file.startsWith(run+path.sep))throw Error("Unavailable");const access=await read(file);if(access.syntheticOnly!==true||access.apiUrl!=="http://127.0.0.1:3450")throw Error("Unavailable");return access.sessions?.[actor];})();if(typeof token!=="string"||!/^[A-Za-z0-9_-]{32,512}$/.test(token))throw Error("Unavailable");headers.set("Authorization","Bearer "+token);applyProductionDomainHeaders(headers,"cmms",scope);
 const r=await fetch(demoApiOrigin("cmms")+route,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});const reader=r.body?.getReader(),chunks:Uint8Array[]=[];let size=0;while(reader){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>524288){await reader.cancel();throw Error("Unavailable")}chunks.push(part.value)}const raw=JSON.parse(Buffer.concat(chunks).toString("utf8")||"{}");
 const cursor=(v:unknown)=>{if(v===null||v===undefined)return null;if(typeof v!=="string"||!/^[A-Za-z0-9_.-]{1,600}$/.test(v))throw Error("Unavailable");return v};
 const safe=(v:unknown,depth=0):Record<string,unknown>=>{if(!v||typeof v!=="object"||Array.isArray(v))throw Error("Unavailable");const row=v as Record<string,unknown>,out:Record<string,unknown>={};for(const k of scalarKeys){const x=row[k];if(x===null||typeof x==="boolean"||typeof x==="number"&&Number.isSafeInteger(x))out[k]=x;else if(typeof x==="string"){if([...x].length>(["symptom","result","summary"].includes(k)?2000:800))throw Error("Unavailable");out[k]=x}}if(row.deleteCounts){const c=row.deleteCounts as Record<string,unknown>,counts:Record<string,number>={};for(const k of ["resources","checklistItems","events","inspectionSnapshots"]){if(!integer(c[k],0,1000000000))throw Error("Unavailable");counts[k]=Number(c[k])}out.deleteCounts=counts}if(depth===0&&row.checklist!==undefined){if(!Array.isArray(row.checklist)||row.checklist.length>20)throw Error("Unavailable");out.checklist=row.checklist.map(x=>safe(x,1))}return out};
 if(r.ok&&["users","list","events"].includes(action)&&(!Array.isArray(raw.items)||raw.items.length>50))throw Error("Unavailable");
 if(r.ok&&["detail","create","patch","assign","start","complete","cancel","archive","restore"].includes(action)&&(!uuid(raw.id)||!integer(raw.version,1,1000000000)||typeof raw.canArchive!=="boolean"||typeof raw.canRestore!=="boolean"))throw Error("Unavailable");
 const validate=(row:Record<string,unknown>)=>{if(!uuid(row.id))throw Error("Unavailable");if(action==="users"){if(!text(row.displayName,120)||!["MANAGER","TECHNICIAN","REQUESTER","VIEWER"].includes(String(row.role)))throw Error("Unavailable");return}if(action==="events"){if(!text(row.kind,40)||typeof row.occurredAt!=="string"||!integer(row.version,1,1000000000))throw Error("Unavailable");return}if(resource==="completion-facts"){if(typeof row.kind!=="string"||!["WORK_ORDER","INSPECTION"].includes(row.kind)||!uuid(row.resourceId)||!uuid(row.assetId)||!text(row.assetName,120)||typeof row.resourceDeleted!=="boolean"||!["totalChecks","passCount","failCount"].every(k=>integer(row[k],0,20)))throw Error("Unavailable");return}if(!integer(row.version,1,1000000000)||typeof row.canArchive!=="boolean"||typeof row.canRestore!=="boolean")throw Error("Unavailable");if(resource==="assets"){if(!text(row.code,32)||!text(row.name,120)||!text(row.location,120)||!uuid(row.responsibleUserId)||!["openWorkCount","scheduledInspectionCount"].every(k=>integer(row[k],0,1000000000)))throw Error("Unavailable")}else if(!uuid(row.assetId)||!text(row.assetName,120)||!text(row.title,120)||typeof row.status!=="string"||!states.includes(row.status))throw Error("Unavailable")};
 if(r.ok&&["list","events","users"].includes(action))raw.items.forEach(validate);
 if(r.ok&&action==="detail")validate(raw);
 const backendCode=raw.error?.code,error=errors.has(backendCode)?backendCode:({400:"invalid_input",401:"unauthorized",403:"forbidden",404:"not_found",409:"state_conflict",410:"already_deleted",412:"stale_version",428:"if_match_required",503:"database_unavailable"} as Record<number,string>)[r.status]??"api_rejected";
 return{status:r.status,...(r.status===429?{retryAfterSeconds:demoRetryAfter(r.headers.get("retry-after"))}:{}),etag:/^"v[1-9][0-9]*"$/.test(r.headers.get("etag")??"")?r.headers.get("etag"):null,data:r.ok?(action==="report"?normalizeCmmsInspectionReport(raw,String(input.id),Number(input.expectedVersion)):Array.isArray(raw.items)?{items:raw.items.map((x:unknown)=>safe(x)),...(action!=="users"?{nextCursor:cursor(raw.nextCursor)}:{})}:safe(raw)):{error}};
}
