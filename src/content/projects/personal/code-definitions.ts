import type { personalProjects } from "./index";

type Project = (typeof personalProjects)[number];
export type CodeExample = { title: string; file: string; excerpt: RegExp | null; usage?: string | null };

// Shared by the build-time source generator. Never accepts a request path.
export function codeExamplesFor(project: Project): readonly CodeExample[] {
  if ("sourceExamples" in project) return project.sourceExamples;
  if ("excerpt" in project) return [{
    title: project.language === "javascript" ? "핵심 JSX" : "핵심 TypeScript",
    file: project.file, excerpt: project.excerpt, usage: null,
  }];
  if (project.slug === "todolist") return [
    { title: "상태 관리", file: "src/features/demos/frontend/todolist/TodoList.tsx", excerpt: /  const \[items, setItems, ready\][\s\S]*?(?=\r?\n  const visible)/, usage: project.technologies[0].usage },
    { title: "필터링", file: "src/features/demos/frontend/todolist/todo.js", excerpt: /export function filterTodos[\s\S]*$/, usage: project.technologies[1].usage },
    { title: "localStorage", file: "src/features/demos/frontend/shared/use-stored-state.ts", excerpt: /export function useStoredState[\s\S]*$/, usage: project.technologies[2].usage },
  ];
  return [{ title: "핵심 JavaScript", file: "src/features/demos/frontend/shellgame/game.js", excerpt: null, usage: null }];
}
