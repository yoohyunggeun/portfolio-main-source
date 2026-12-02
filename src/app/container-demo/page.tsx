import {notFound} from "next/navigation";
import {containerDemoEnabled} from "@/server/container-runtime";
import {ContainerDemoEntry} from "@/components/projects/container-demo-entry";
export const dynamic="force-dynamic";
export default function Page(){if(!containerDemoEnabled())notFound();return <ContainerDemoEntry/>}
