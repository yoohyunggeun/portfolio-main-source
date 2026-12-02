import {observeRequestNodeVersion} from "@/server/runtime-version-observer";
import {headers} from "next/headers";
import type { Metadata } from "next";
import "./globals.css";
import "./ui-v33.css";
import "./project-workspaces.css";

export const metadata: Metadata = {
  title: { default: "Geunyfolio", template: "%s | Geunyfolio" },
  description: "Java 기반 기업 시스템 구축·연동·운영 경험과 개인 개발 포트폴리오",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce=process.env.PORTFOLIO_CONTAINER_BUILD==="1"||["container-local","production-rehearsal-v1","production-demo-v1","core-auth-rehearsal-v1"].includes(process.env.PORTFOLIO_RUNTIME_MODE??"")?(await headers()).get("x-portfolio-csp-nonce")??undefined:undefined;
  if(process.env.VERCEL==="1"){await headers();observeRequestNodeVersion()}
  return <html lang="ko" data-theme="black" suppressHydrationWarning><head><script nonce={nonce} dangerouslySetInnerHTML={{ __html: `(function(){try{document.documentElement.dataset.theme=localStorage.getItem('portfolio-ui-theme-v33')==='white'?'white':'black'}catch(e){}})()` }} /></head><body>{children}</body></html>;
}
