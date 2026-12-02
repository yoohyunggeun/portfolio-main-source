import {ProjectRuntimeUnavailable} from "@/components/projects/project-runtime-unavailable";
import {DemoWorkspaceGate} from "@/components/projects/demo-workspace-gate";import {demoBootstrap} from "@/server/demo-spaces";
import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {cmmsPreviewEnabled} from "@/server/cmms-api-preview";
import {CmmsWorkspace} from "@/components/projects/cmms-workspace";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"CMMS 업무공간":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;if(!cmmsPreviewEnabled())return <ProjectRuntimeUnavailable/>;const demo=await demoBootstrap("cmms");return demo.enabled?<DemoWorkspaceGate project="cmms" key={demo.initialContextId??demo.initialProblem??"initial"} initialContextId={demo.initialContextId} initialProblem={demo.initialProblem}><CmmsWorkspace/></DemoWorkspaceGate>:<CmmsWorkspace/>}
