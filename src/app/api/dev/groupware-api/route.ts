import {demoRequestAllowed} from "@/server/container-runtime";
import {NextRequest,NextResponse} from "next/server";
import {canReadProjects} from "@/server/access/session";
import {callGroupwarePreview,groupwarePreviewEnabled} from "@/server/groupware-api-preview";
import {visitorDemoEnabled,resolveDemoDomain,DemoSpaceError} from "@/server/demo-spaces";
export const dynamic="force-dynamic";
const json=(data:unknown,status:number,retryAfterSeconds?:number)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store",...(retryAfterSeconds!==undefined?{"Retry-After":String(retryAfterSeconds)}:{})}});
export async function POST(request:NextRequest){
 if(!groupwarePreviewEnabled())return json({error:"not_available"},404);
 const host=request.headers.get("host");if(!demoRequestAllowed(request.headers)||!await canReadProjects())return json({error:"forbidden"},403);
 if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")??0)>65536)return json({error:"invalid_request"},400);
 try{const reader=request.body?.getReader();if(!reader)return json({error:"invalid_request"},400);const chunks:Uint8Array[]=[];let size=0;while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>65536){await reader.cancel();return json({error:"invalid_request"},400)}chunks.push(part.value)}const input=JSON.parse(Buffer.concat(chunks).toString("utf8"));if(!input||typeof input!=="object"||Array.isArray(input))return json({error:"invalid_request"},400);const {demoContext,...domainInput}=input;const scope=visitorDemoEnabled("groupware")?await resolveDemoDomain("groupware",String(input.actor),demoContext):undefined;const result=await callGroupwarePreview(domainInput,scope);if("pdf" in result&&result.pdf)return new NextResponse(result.pdf,{status:200,headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${result.filename}"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});return json(result,result.status,"retryAfterSeconds" in result?result.retryAfterSeconds:undefined)}catch(error){if(error instanceof DemoSpaceError)return json({status:error.status,data:{error:error.code},error:error.code},error.status,error.retryAfterSeconds);const invalid=error instanceof Error&&error.message==="Invalid";return json({error:invalid?"invalid_request":"local_api_unavailable"},invalid?400:503)}
}
