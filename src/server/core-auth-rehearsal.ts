import "server-only";
export const coreAuthRehearsalMode=()=>process.env.PORTFOLIO_RUNTIME_MODE==="core-auth-rehearsal-v1";
