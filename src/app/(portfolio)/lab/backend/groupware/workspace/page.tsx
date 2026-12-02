import {ProjectRuntimeUnavailable} from "@/components/projects/project-runtime-unavailable";
import {DemoWorkspaceGate} from "@/components/projects/demo-workspace-gate";import {demoBootstrap} from "@/server/demo-spaces";
import {canReadProjects} from "@/server/access/session";
import {ProjectLock} from "@/components/access/project-lock";
import {groupwarePreviewEnabled} from "@/server/groupware-api-preview";
import {GroupwareWorkspace} from "@/components/projects/groupware-workspace";
export const dynamic="force-dynamic";
export async function generateMetadata(){return{title:await canReadProjects()?"전자결재 업무공간":"프로젝트 열람 안내",robots:{index:false,follow:false}}}
export default async function Page(){if(!await canReadProjects())return <ProjectLock/>;if(!groupwarePreviewEnabled())return <ProjectRuntimeUnavailable/>;const demo=await demoBootstrap("groupware");return demo.enabled?<DemoWorkspaceGate project="groupware" key={demo.initialContextId??demo.initialProblem??"initial"} initialContextId={demo.initialContextId} initialProblem={demo.initialProblem}><GroupwareWorkspace/></DemoWorkspaceGate>:<GroupwareWorkspace/>}
