import {demoRequestAllowed} from "@/server/container-runtime";
import { NextRequest, NextResponse } from "next/server";
import { canReadProjects } from "@/server/access/session";
import { callTaskPreview, taskPreviewEnabled } from "@/server/task-api-preview";
import {visitorDemoEnabled,resolveDemoDomain,DemoSpaceError} from "@/server/demo-spaces";
export const dynamic = "force-dynamic";
const json = (data: unknown, status: number,retryAfterSeconds?:number) => NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store",...(retryAfterSeconds!==undefined?{"Retry-After":String(retryAfterSeconds)}:{}) } });
export async function POST(request: NextRequest) {
  if (!taskPreviewEnabled()) return json({ error: "not_available" }, 404);
  const host = request.headers.get("host"), origin = request.headers.get("origin");
  if (!demoRequestAllowed(request.headers)) return json({ error: "forbidden" }, 403);
  if (!await canReadProjects()) return json({ error: "forbidden" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json") || Number(request.headers.get("content-length") ?? 0) > 8192) return json({ error: "invalid_request" }, 400);
  try {
    const reader = request.body?.getReader(); if (!reader) return json({ error: "invalid_request" }, 400);
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) { const part = await reader.read(); if (part.done) break; size += part.value.length; if (size > 8192) { await reader.cancel(); return json({ error: "invalid_request" }, 400); } chunks.push(part.value); }
    const input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "invalid_request" }, 400);
    const {demoContext,...domainInput}=input;const scope=visitorDemoEnabled("taskflow")?await resolveDemoDomain("taskflow",String(input.role),demoContext):undefined;
    const result = await callTaskPreview(domainInput,scope); return json(result, result.status,result.retryAfterSeconds);
  } catch(error) { if(error instanceof DemoSpaceError)return json({status:error.status,data:{error:error.code},error:error.code},error.status,error.retryAfterSeconds);return json({ error: error instanceof Error && error.message === "Invalid" ? "invalid_request" : "local_api_unavailable" }, error instanceof Error && error.message === "Invalid" ? 400 : 503); }
}
