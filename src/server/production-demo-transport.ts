import "server-only";
import type {DemoProject} from "@/lib/demo-space";
import type {ProductionControlRequest} from "./production-demo-protocol";
import {demoRetryAfter} from "@/lib/demo-space";

const origin=()=>productionRehearsalMode()?"https://demo-edge:8443":"https://api.geunyfolio.com";
export const productionRehearsalMode=()=>process.env.PORTFOLIO_RUNTIME_MODE==="production-rehearsal-v1";
const apps=["taskflow","erp","wms","mes","cmms","groupware"] as const;
export const productionDemoMode=()=>process.env.PORTFOLIO_RUNTIME_MODE==="production-demo-v1"||productionRehearsalMode();
function value(name:string){const v=process.env[name];if(!v||v!==v.trim()||/[\r\n\0]/.test(v)||v.length>4096)throw Error("Production demo configuration unavailable");return v}
export function productionDemoConfiguration(app:DemoProject){
 if(!productionDemoMode()||!apps.includes(app))throw Error("Production demo disabled");
 const enabled=value("PORTFOLIO_VISITOR_DEMO_PROJECTS").split(",");
 if(productionRehearsalMode()&&enabled.length!==1)throw Error("Exactly one rehearsal app required");
 if(new Set(enabled).size!==enabled.length||enabled.some(x=>!apps.includes(x as DemoProject))||!enabled.includes(app))throw Error("Production demo disabled");
 const signingKey=value("PORTFOLIO_PRODUCTION_DEMO_SIGNING_KEY"),ownerKey=value("PORTFOLIO_PRODUCTION_DEMO_OWNER_KEY");
 if(!/^[A-Za-z0-9_-]{43,512}$/.test(signingKey)||!/^[A-Za-z0-9_-]{43,512}$/.test(ownerKey)||signingKey===ownerKey)throw Error("Production demo keys unavailable");
 const issuer=new URL(value("PORTFOLIO_ACCESS_URL"));
 if(issuer.origin!==origin()||!["/","/v1/"].includes(issuer.pathname)||issuer.search||issuer.hash||issuer.username||issuer.password)throw Error("Production issuer unavailable");
 return{base:origin()+"/demo/"+app,signingKey,ownerKey,gateway:value("PORTFOLIO_"+app.toUpperCase()+"_DEMO_GATEWAY_TOKEN"),accessId:value("PORTFOLIO_CF_ACCESS_CLIENT_ID"),accessSecret:value("PORTFOLIO_CF_ACCESS_CLIENT_SECRET")};
}
export function productionDemoRequestAllowed(headers:Headers){const host=productionRehearsalMode()?"localhost:3461":"geuny.vercel.app";return productionDemoMode()&&headers.get("host")===host&&headers.get("origin")==="https://"+host&&(!headers.get("sec-fetch-site")||headers.get("sec-fetch-site")==="same-origin")}
export function productionPrivateHeaders(app:DemoProject){const c=productionDemoConfiguration(app);return new Headers({"CF-Access-Client-Id":c.accessId,"CF-Access-Client-Secret":c.accessSecret})}
/** Fixed server destinations only. No caller supplied URL or credential headers. */
export const productionControlRequest:ProductionControlRequest=async(app,operation,body)=>{
 const c=productionDemoConfiguration(app),headers=productionPrivateHeaders(app);
 headers.set("Authorization","Bearer "+c.gateway);headers.set("Content-Type","application/json");
 const suffix=operation==="open"?"":"/"+operation;
 const response=await fetch(c.base+"/api/v1/demo/bootstrap"+suffix,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
 const reader=response.body?.getReader(),chunks:Uint8Array[]=[];let size=0;while(reader){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>65536){await reader.cancel();throw Error("Invalid demo response")}chunks.push(part.value)}const bytes=Buffer.concat(chunks).toString("utf8");
 let parsed:unknown;try{parsed=JSON.parse(bytes)}catch{throw Error("Invalid demo response")}
 return{status:response.status,body:parsed,retryAfterSeconds:demoRetryAfter(response.headers.get("retry-after"))};
};
