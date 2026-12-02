import {coreAuthRehearsalMode} from "@/server/core-auth-rehearsal";
import {productionDemoMode} from "@/server/production-demo-transport";
export function ProjectRuntimeUnavailable(){return productionDemoMode()||coreAuthRehearsalMode()?<section className="page-section"><h1>업무 체험 준비 중</h1><p>이 프로젝트의 체험 연결을 아직 열지 않았거나 현재 연결 상태를 확인하고 있습니다. 다른 프로젝트와 기존 자료 열람은 계속 이용할 수 있습니다.</p><p>잠시 뒤 다시 확인해 주세요. 이 화면에서는 등록·변경 요청을 보내지 않습니다.</p></section>:<section className="page-section"><h1>로컬 업무공간 연결 안내</h1><p>이 프로젝트의 실행 화면은 소유자 PC의 로컬 개발 미리보기에서 제공합니다.</p></section>}

