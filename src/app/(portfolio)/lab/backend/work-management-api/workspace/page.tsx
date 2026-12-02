import {ProjectRuntimeUnavailable} from "@/components/projects/project-runtime-unavailable";
import {DemoWorkspaceGate} from "@/components/projects/demo-workspace-gate";
import {demoBootstrap} from "@/server/demo-spaces";
import { canReadProjects } from "@/server/access/session";
import { ProjectLock } from "@/components/access/project-lock";
import { TaskWorkspace } from "@/components/projects/task-workspace";
import { taskPreviewEnabled } from "@/server/task-api-preview";
export const dynamic="force-dynamic";
export async function generateMetadata(){return {title:await canReadProjects()?"팀 업무관리 프로젝트":"프로젝트 열람 안내",robots:{index:false,follow:false}};}
export default async function Workspace(){if(!await canReadProjects())return <ProjectLock/>;if(!taskPreviewEnabled())return <ProjectRuntimeUnavailable/>;const demo=await demoBootstrap("taskflow");return demo.enabled?<DemoWorkspaceGate project="taskflow" key={demo.initialContextId??demo.initialProblem??"initial"} initialContextId={demo.initialContextId} initialProblem={demo.initialProblem}><TaskWorkspace/></DemoWorkspaceGate>:<TaskWorkspace/>;}
