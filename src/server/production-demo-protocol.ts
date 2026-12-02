import "server-only";
import type {DemoProject} from "@/lib/demo-space";
import {productionPublicContext,productionRenewalKey,readProductionIdentity,signProductionIdentity,type ProductionDemoIdentity} from "./production-demo-identity";

export type ProductionOperation="open"|"status"|"close"|"renew"|"domain";
export type ProductionControlOperation="open"|"status"|"close"|"binding";
export type ProductionControlReply={status:number;body:unknown;retryAfterSeconds?:number};
export type ProductionProtocolInput={app:DemoProject;ownerKey:string;secret:string;cookie?:string;expected?:unknown;actorKey:string;operation:ProductionOperation;now?:number};
export type ProductionProtocolResult={identity:ProductionDemoIdentity;publicContextId:string;signedCookie:string;space:Record<string,unknown>;status:number};
export type ProductionControlRequest=(app:DemoProject,operation:ProductionControlOperation,body:Record<string,string>)=>Promise<ProductionControlReply>;
export class ProductionProtocolError extends Error{contextId?:string;retryAfterSeconds?:number;constructor(readonly code:string,readonly status:number){super(code)}}
const known=new Set(["demo_not_found","demo_context_changed","demo_cleanup_pending","demo_expired","demo_closed","demo_capacity","demo_unavailable","demo_request_busy","demo_rate_limited","demo_quota_exceeded","outcome_unknown"]);
function record(value:unknown):Record<string,unknown>{if(!value||typeof value!=="object"||Array.isArray(value))throw new ProductionProtocolError("demo_unavailable",503);return value as Record<string,unknown>}
function metadata(app:DemoProject,ownerKey:string,value:unknown,secret:string,now:number):ProductionDemoIdentity{
 const raw=record(value);if(typeof raw.contextId!=="string"||typeof raw.issuedAt!=="string")throw new ProductionProtocolError("demo_unavailable",503);
 const identity={version:1 as const,app,ownerKey,contextId:raw.contextId,issuedAt:raw.issuedAt};
 try{const signed=signProductionIdentity(identity,secret),parsed=readProductionIdentity(signed,app,secret,now);if(!parsed)throw Error("Invalid");return parsed}catch{throw new ProductionProtocolError("demo_unavailable",503)}
}
async function control(request:ProductionControlRequest,app:DemoProject,operation:ProductionControlOperation,body:Record<string,string>){
 let result:ProductionControlReply;try{result=await request(app,operation,body)}catch(error){if(error instanceof ProductionProtocolError)throw error;throw new ProductionProtocolError(operation==="open"||operation==="close"?"outcome_unknown":"demo_unavailable",503)}
 if(result.status<200||result.status>=300){const value=record(result.body),err=value.error&&typeof value.error==="object"?record(value.error):{},candidate=err.code;const code=typeof candidate==="string"&&known.has(candidate)?candidate:"demo_unavailable";const failure=new ProductionProtocolError(code,code==="demo_unavailable"?503:result.status);if(result.retryAfterSeconds!==undefined)failure.retryAfterSeconds=result.retryAfterSeconds;throw failure}
 return result;
}
/** Private server protocol only. Caller must verify current issuer and origin before invoking.
 * Cookie/space return values must never be forwarded without the public descriptor allowlist. */
export async function productionDemoProtocol(input:ProductionProtocolInput,request:ProductionControlRequest):Promise<ProductionProtocolResult>{
 const {app,ownerKey,secret,operation,actorKey}=input,now=input.now??Date.now();
 let identity:ProductionDemoIdentity|null=input.cookie?readProductionIdentity(input.cookie,app,secret,now):null;
 const invalidCookie=!!input.cookie&&!identity,changedOwner=!!identity&&identity.ownerKey!==ownerKey;
 if(operation!=="renew"&&(invalidCookie||changedOwner))throw new ProductionProtocolError(changedOwner?"demo_access_changed":"demo_context_changed",409);
 if(invalidCookie||changedOwner)identity=null;
 const hadCurrentCookie=!!identity;
 if(operation==="domain"&&!identity)throw new ProductionProtocolError("demo_not_started",409);
 // Binding recovers only server-owned metadata; never provisions or changes idle TTL.
 if(!identity){try{const current=await control(request,app,"binding",{ownerKey});const body=record(current.body);if(Object.keys(body).some(k=>!["contextId","issuedAt"].includes(k)))throw new ProductionProtocolError("demo_unavailable",503);identity=metadata(app,ownerKey,body,secret,now)}catch(error){if(!(error instanceof ProductionProtocolError&&error.code==="demo_not_found"&&error.status===404))throw error}}
 const currentPublic=identity?productionPublicContext(identity,secret):undefined;
 const needsExpected=operation==="status"||operation==="close"||operation==="domain"||hadCurrentCookie||input.expected!==undefined;
 // Explicit renew after a changed owner/key may start the newly verified owner, never inherit old scope.
 const newOwnerRenew=operation==="renew"&&(invalidCookie||changedOwner||!identity);
 if(!identity&&(operation==="status"||operation==="close"))throw new ProductionProtocolError("demo_not_found",404);
 if(!newOwnerRenew&&needsExpected&&(!currentPublic||input.expected!==currentPublic)){const error=new ProductionProtocolError("demo_context_changed",409);error.contextId=currentPublic;throw error}
 try{
  let result:ProductionControlReply;
  if(operation==="status"||operation==="close")result=await control(request,app,operation,{ownerKey,contextId:identity!.contextId});
  else{const body:Record<string,string>={ownerKey,actorKey};if(identity)body.expectedContextId=identity.contextId;if(operation==="renew"&&identity)body.renewalKey=productionRenewalKey(app,ownerKey,identity.contextId,secret);result=await control(request,app,"open",body)}
  const envelope=record(result.body);if(Object.keys(envelope).some(k=>!["contextId","issuedAt","space"].includes(k)))throw new ProductionProtocolError("demo_unavailable",503);
  const next=metadata(app,ownerKey,envelope,secret,now),space=record(envelope.space);
  if(operation!=="renew"&&identity&&(next.contextId!==identity.contextId||next.issuedAt!==identity.issuedAt))throw new ProductionProtocolError("demo_context_changed",409);
  if((operation==="close"&&!["DRAINING","DELETED"].includes(String(space.state)))||!["ACTIVE","DRAINING","DELETED"].includes(String(space.state)))throw new ProductionProtocolError("demo_unavailable",503);
  return{identity:next,publicContextId:productionPublicContext(next,secret),signedCookie:signProductionIdentity(next,secret),space,status:result.status};
 }catch(error){if(error instanceof ProductionProtocolError&&!error.contextId)error.contextId=currentPublic;throw error}
}
