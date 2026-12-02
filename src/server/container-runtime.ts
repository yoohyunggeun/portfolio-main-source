import {productionDemoMode,productionDemoConfiguration,productionPrivateHeaders,productionDemoRequestAllowed} from "./production-demo-transport";
import "server-only";
import {containerMode,configuration,secret,requiredSecretNames} from "../../docker/frontend/runtime-config.cjs";
import type {DemoProject} from "@/lib/demo-space";
const ports:Record<DemoProject,number>={taskflow:3380,erp:3410,wms:3420,mes:3430,cmms:3450,groupware:3440};
export const containerDemoEnabled=()=>containerMode();
export const demoApiOrigin=(app:DemoProject)=>productionDemoMode()?productionDemoConfiguration(app).base:containerMode()?(configuration().selectedApp===app?configuration().apiOrigins[app]:(()=>{throw Error("Container app disabled")})()):"http://127.0.0.1:"+ports[app];
export const containerAppEnabled=(app:DemoProject)=>{if(!containerMode())return false;try{return configuration().selectedApp===app}catch{return false}};
export const containerRequiredSecrets=()=>requiredSecretNames();
export const containerSecret=(name:string)=>secret(name);
export function demoRequestAllowed(headers:Headers){if(productionDemoMode())return productionDemoRequestAllowed(headers);if(containerMode()){try{const expected=new URL(configuration().publicOrigin);return headers.get("host")===expected.host&&headers.get("origin")===expected.origin}catch{return false}}const host=headers.get("host");return ["127.0.0.1:3502","localhost:3502"].includes(host??"")&&headers.get("origin")==="http://"+host}

export function applyProductionDomainHeaders(headers:Headers,app:DemoProject,scope?:{productionHeaders?:Record<string,string>}|null){if(!productionDemoMode())return;if(!scope?.productionHeaders)throw Error("Production demo scope required");productionPrivateHeaders(app).forEach((value,key)=>headers.set(key,value));for(const [key,value]of Object.entries(scope.productionHeaders))headers.set(key,value)}
