import "server-only";
import {createHmac,timingSafeEqual} from "node:crypto";
import type {DemoProject} from "@/lib/demo-space";

export type ProductionDemoIdentity={version:1;app:DemoProject;ownerKey:string;contextId:string;issuedAt:string};
const apps=new Set(["taskflow","erp","wms","mes","cmms","groupware"]);
const opaque=/^[A-Za-z0-9_-]{43}$/;
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
function key(secret:string){if(!/^[A-Za-z0-9_-]{43,512}$/.test(secret))throw Error("Invalid production signing material");return secret}
function digest(secret:string,purpose:string,parts:string[]){return createHmac("sha256",key(secret)).update(JSON.stringify([purpose,...parts])).digest()}
function normalized(value:unknown):ProductionDemoIdentity{
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Invalid production context");
 const x=value as Record<string,unknown>;
 if(Object.keys(x).length!==5||Object.keys(x).some(k=>!["version","app","ownerKey","contextId","issuedAt"].includes(k))||x.version!==1||typeof x.app!=="string"||!apps.has(x.app)||typeof x.ownerKey!=="string"||!opaque.test(x.ownerKey)||typeof x.contextId!=="string"||!uuid.test(x.contextId)||typeof x.issuedAt!=="string"||!Number.isFinite(Date.parse(x.issuedAt))||new Date(x.issuedAt).toISOString()!==x.issuedAt)throw Error("Invalid production context");
 return{version:1,app:x.app as DemoProject,ownerKey:x.ownerKey,contextId:x.contextId.toLowerCase(),issuedAt:x.issuedAt};
}
export function productionOwnerKey(app:DemoProject,verifiedToken:string,secret:string){if(!apps.has(app)||!verifiedToken||verifiedToken.length>4096)throw Error("Invalid verified access binding");return digest(secret,"production-demo-owner-v1",[app,verifiedToken]).toString("base64url")}
export function signProductionIdentity(value:ProductionDemoIdentity,secret:string){const identity=normalized(value),payload=Buffer.from(JSON.stringify(identity)).toString("base64url");return payload+"."+digest(secret,"production-demo-cookie-v1",[payload]).toString("base64url")}
export function readProductionIdentity(value:string,app:DemoProject,secret:string,now=Date.now()):ProductionDemoIdentity|null{
 try{if(value.length>2048)return null;const [payload,signature,...extra]=value.split(".");if(extra.length||!payload||!/^[A-Za-z0-9_-]+$/.test(payload)||!opaque.test(signature??""))return null;const expected=Buffer.from(digest(secret,"production-demo-cookie-v1",[payload]).toString("base64url")),actual=Buffer.from(signature);if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return null;const identity=normalized(JSON.parse(Buffer.from(payload,"base64url").toString("utf8")));if(identity.app!==app||Date.parse(identity.issuedAt)>now+30000)return null;return identity}catch{return null}
}
export function productionPublicContext(value:ProductionDemoIdentity,secret:string){const x=normalized(value);return digest(secret,"production-demo-public-v1",[x.app,x.ownerKey,x.contextId,x.issuedAt]).toString("base64url")}
export function productionRenewalKey(app:DemoProject,ownerKey:string,expectedContextId:string,secret:string){if(!apps.has(app)||!opaque.test(ownerKey)||!uuid.test(expectedContextId))throw Error("Invalid production renewal context");const bytes=digest(secret,"production-demo-renew-v1",[app,ownerKey,expectedContextId.toLowerCase()]).subarray(0,16);bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const hex=bytes.toString("hex");return[hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join("-")}
