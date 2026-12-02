import {productionDemoMode} from "./production-demo-transport";
import "server-only";
import {containerDemoEnabled,containerAppEnabled,demoApiOrigin,applyProductionDomainHeaders} from "./container-runtime";
import {DemoDomainContext,visitorDemoEnabled} from "./demo-spaces";
import {demoMessages,demoRetryAfter} from "@/lib/demo-space";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
export const taskPreviewEnabled = () => productionDemoMode()?visitorDemoEnabled("taskflow"):containerDemoEnabled()?containerAppEnabled("taskflow"):process.env.PORTFOLIO_TASK_API_PREVIEW === "1" && process.env.PORTFOLIO_ACCESS_URL === "http://127.0.0.1:3501/v1/";
const uuid = (x: unknown): x is string => typeof x === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
async function readSmallJson(file: string) { if ((await stat(file)).size > 32768) throw Error("Unavailable"); return JSON.parse(await readFile(file, "utf8")); }
export async function callTaskPreview(input: Record<string, unknown>,scope?:DemoDomainContext) {
  if (!taskPreviewEnabled()) throw Error("Disabled");
  if(visitorDemoEnabled("taskflow")&&!scope)throw Error("Unavailable");
  const action = input.action, role = input.role;
  if (!["session", "projects", "members", "tasks", "detail", "events", "create", "patch", "transition", "restore", "archive", "deletionPreview", "delete"].includes(String(action)) || !(scope?["adminA","memberAAdminB","memberB"]:["adminA", "memberAAdminB", "guest"]).includes(String(role))) throw Error("Invalid");
  const access:Record<string,any> = scope?{projectA:scope.projectId,projectB:null,sessions:{[String(role)]:scope.token}}:await(async()=>{
  const local = await realpath(path.resolve(process.cwd(), "../portfolio-backend-taskflow/.local"));
  const current = await readSmallJson(path.join(local, "current.private.json"));
  if (typeof current.run !== "string") throw Error("Unavailable");
  const run = await realpath(current.run);
  if (!run.startsWith(local + path.sep)) throw Error("Unavailable");
  const accessFile = await realpath(path.join(run, "access.private.json"));
  if (!accessFile.startsWith(run + path.sep)) throw Error("Unavailable");
  return await readSmallJson(accessFile);
  })();
  if(scope&&input.project!==undefined&&input.project!=="A")throw Error("Invalid");
  if (input.project !== undefined && !["A", "B"].includes(String(input.project))) throw Error("Invalid");
  const project = input.project === "B" ? access.projectB : access.projectA;
  if (!uuid(project)) throw Error("Unavailable");
  let route = action === "session" ? "/api/v1/session" : "/api/v1/projects", method = "GET", body: string | undefined;
  const headers = new Headers();
  if (role !== "guest") {
    const token = access.sessions?.[String(role)];
    if (typeof token !== "string" || token.length < 32 || token.length > 512 || !/^[A-Za-z0-9_-]+$/.test(token)) throw Error("Unavailable");
    headers.set("Authorization", "Bearer " + token);applyProductionDomainHeaders(headers,"taskflow",scope);
  }
  const taskBase = "/api/v1/projects/" + project + "/tasks";
  if (action === "members") route = "/api/v1/projects/" + project + "/members";
  if (["tasks", "events"].includes(String(action))) {
    const query = new URLSearchParams({limit:"50"});
    if (input.cursor !== undefined && input.cursor !== null) { if (typeof input.cursor !== "string" || !/^[A-Za-z0-9_.-]{1,600}$/.test(input.cursor)) throw Error("Invalid"); query.set("cursor",input.cursor); }
    if (action === "tasks") { if(input.archived !== undefined && typeof input.archived !== "boolean") throw Error("Invalid"); query.set("archived",input.archived ? "true" : "false"); route = taskBase; }
    else { if(!uuid(input.taskId)) throw Error("Invalid"); route = taskBase + "/" + input.taskId + "/events"; }
    route += "?" + query;
  }
  if (action === "detail") { if(!uuid(input.taskId)) throw Error("Invalid"); route = taskBase + "/" + input.taskId; }
  if (["create","patch"].includes(String(action))) {
    const description = input.description ?? (action === "create" ? "포트폴리오 로컬 합성 체험" : undefined);
    const hasAssignee = Object.hasOwn(input,"assigneeId") || action === "create";
    const assignee = input.assigneeId === undefined && action === "create" ? (scope?null:access.memberAUser) : input.assigneeId;
    const due = input.dueDate === undefined && action === "create" ? null : input.dueDate;
    if (typeof input.title !== "string" || !input.title.trim() || input.title.length > 120 || typeof description !== "string" || description.length > 2000) throw Error("Invalid");
    if(hasAssignee && assignee !== null && !uuid(assignee)) throw Error("Invalid");
    if(due !== null && (typeof due !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(due))) throw Error("Invalid");
    route = taskBase; method = "POST";
    body = JSON.stringify({title:input.title.trim(),description,dueDate:due,...(hasAssignee?{assigneeId:assignee}:{})});
  }
  if (["patch","transition","archive"].includes(String(action))) {
    if (!uuid(input.taskId) || typeof input.etag !== "string" || !/^"v[1-9][0-9]{0,9}"$/.test(input.etag)) throw Error("Invalid");
    headers.set("If-Match", input.etag); route = taskBase + "/" + input.taskId;
    if(action === "patch") method = "PATCH";
    else if(action === "archive") { route += "/archive"; method = "POST"; }
    else { if(!["TODO","IN_PROGRESS","DONE"].includes(String(input.toStatus))) throw Error("Invalid"); route += "/transitions"; method = "POST"; body = JSON.stringify({toStatus:input.toStatus}); }
  }
  if(action==="restore"){if(!uuid(input.taskId)||!uuid(input.key)||typeof input.etag!=="string"||!/^"v[1-9][0-9]{0,9}"$/.test(input.etag))throw Error("Invalid");route=taskBase+"/"+input.taskId+"/restore";method="POST";body="{}";headers.set("If-Match",input.etag);headers.set("Idempotency-Key",input.key)}
  if(action==="deletionPreview"||action==="delete") {if(!uuid(input.taskId))throw Error("Invalid");route=taskBase+"/"+input.taskId;if(action==="deletionPreview")route+="/deletion-preview";else{if(!uuid(input.key)||typeof input.etag!=="string"||!/^"v[1-9][0-9]{0,9}"$/.test(input.etag))throw Error("Invalid");method="DELETE";headers.set("If-Match",input.etag);headers.set("Idempotency-Key",input.key)}}
  if(scope&&method!=="GET"){if(!uuid(input.key))throw Error("Invalid");headers.set("Idempotency-Key",input.key)}
  if (body) headers.set("Content-Type", "application/json");
  const response = await fetch(demoApiOrigin("taskflow") + route, { method, headers, body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000) });
  const reader = response.body?.getReader(); let text = "", size = 0;
  if (reader) { const decoder = new TextDecoder(); while (true) { const part = await reader.read(); if (part.done) break; size += part.value.length; if (size > 262144) { await reader.cancel(); throw Error("Unavailable"); } text += decoder.decode(part.value, { stream: true }); } text += decoder.decode(); }
  const raw = text ? JSON.parse(text) : {};
  const select = (value: unknown): Record<string, unknown> => {
    const row = value && typeof value === "object" ? value as Record<string, unknown> : {}, safe: Record<string, unknown> = {};
    for (const key of ["id","projectId","creatorId","assigneeId","userId","name","displayName","title","description","role","status","version","dueDate","archivedAt","createdAt","updatedAt","expiresAt","serverNow","actorId","kind","fromStatus","toStatus","taskVersion","occurredAt","canRestore","restoreBlockedReason","canDelete","blockedReason","retainedMovementCount","deleted","deletedEvents"]) {
      const v=row[key]; if(v===null||typeof v==="boolean") safe[key]=v; else if(typeof v==="string") safe[key]=v.slice(0,key==="description"?2000:240); else if(typeof v==="number" && Number.isFinite(v)) safe[key]=v;
    }
    if(action === "projects") { if(row.id===access.projectA) safe.projectKey="A"; if(row.id===access.projectB) safe.projectKey="B"; }

    if(row.deleteCounts&&typeof row.deleteCounts==="object"){const counts=row.deleteCounts as Record<string,unknown>;if(!Number.isSafeInteger(counts.tasks)||!Number.isSafeInteger(counts.events)||Number(counts.tasks)<0||Number(counts.events)<0)throw Error("Unavailable");safe.deleteCounts={tasks:counts.tasks,events:counts.events}}
    return safe;
  };
  const backendCode = raw.error && typeof raw.error === "object" ? raw.error.code : undefined;
  const code = Object.hasOwn(demoMessages,backendCode)?backendCode:["parent_archived","item_archived","location_archived","identifier_conflict","assignee_not_member","outcome_unknown","database_unavailable","locked","archived","not_completed","invalid_transition","not_archived","already_deleted"].includes(backendCode) ? backendCode : ({401:"unauthorized",403:"forbidden",404:"not_found",409:"state_conflict",410:"already_deleted",412:"version_conflict",428:"version_required",400:"invalid_request",503:"unavailable"} as Record<number,string>)[response.status] ?? "api_rejected";
  const data = response.ok ? (Array.isArray(raw.items) ? {items:raw.items.slice(0,50).map(select),nextCursor:typeof raw.nextCursor === "string" && /^[A-Za-z0-9_.-]{1,600}$/.test(raw.nextCursor)?raw.nextCursor:null} : select(raw)) : {error:code};

  const etag = response.headers.get("etag");
  const retryAfterSeconds=response.status===429?demoRetryAfter(response.headers.get("retry-after")):undefined;
  return { status: response.status,...(retryAfterSeconds!==undefined?{retryAfterSeconds}:{}), etag: etag && /^"v[1-9][0-9]*"$/.test(etag) ? etag : null, data };
}
