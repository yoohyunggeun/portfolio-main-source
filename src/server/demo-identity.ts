import "server-only";
import {createHash,createHmac,randomBytes,timingSafeEqual} from "node:crypto";
export type DemoIdentity={app:string;accessHash:string;nonce:string;issuedAt:string};
const initials=new Map<string,DemoIdentity>();
export function accessDigest(token:string){return createHash("sha256").update(token).digest("base64url")}
export function demoKey(identity:DemoIdentity,secret:string){return createHmac("sha256",secret).update(JSON.stringify([identity.app,identity.nonce])).digest("base64url")}
export function publicDemoContext(identity:DemoIdentity,secret:string){return createHmac("sha256",secret).update("public-context:"+demoKey(identity,secret)).digest("base64url")}
export function newDemoIdentity(app:string,accessHash:string,now=Date.now()):DemoIdentity{return{app,accessHash,nonce:randomBytes(32).toString("base64url"),issuedAt:new Date(now).toISOString()}}
export function initialDemoIdentity(app:string,accessHash:string,now=Date.now()){
 for(const [key,value]of initials)if(now-Date.parse(value.issuedAt)>86400000)initials.delete(key);
 const key=app+":"+accessHash,old=initials.get(key);if(old)return old;
 if(initials.size>=128)throw Error("demo_capacity");const identity=newDemoIdentity(app,accessHash,now);initials.set(key,identity);return identity;
}
export function signDemoIdentity(identity:DemoIdentity,secret:string){const payload=Buffer.from(JSON.stringify(identity)).toString("base64url");return payload+"."+createHmac("sha256",secret).update(payload).digest("base64url")}
export function readSignedDemoIdentity(value:string,app:string,secret:string,now=Date.now()):DemoIdentity|null{
 try{if(value.length>2048)return null;const [payload,signature,...extra]=value.split(".");if(extra.length||!payload||!signature)return null;const expected=createHmac("sha256",secret).update(payload).digest("base64url");if(signature.length!==expected.length||!timingSafeEqual(Buffer.from(signature),Buffer.from(expected)))return null;
 const x=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")),issued=Date.parse(x.issuedAt);if(x.app!==app||typeof x.accessHash!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(x.accessHash)||typeof x.nonce!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(x.nonce)||!Number.isFinite(issued)||issued>now+30000||now-issued>86400000||new Date(issued).toISOString()!==x.issuedAt)return null;return{app,accessHash:x.accessHash,nonce:x.nonce,issuedAt:x.issuedAt};
 }catch{return null}
}

export function readDemoIdentity(value:string,app:string,accessHash:string,secret:string,now=Date.now()){const identity=readSignedDemoIdentity(value,app,secret,now);return identity?.accessHash===accessHash?identity:null}
export function rememberDemoIdentity(identity:DemoIdentity){const key=identity.app+":"+identity.accessHash;if(!initials.has(key)&&initials.size>=128)throw Error("demo_capacity");initials.set(key,identity)}
