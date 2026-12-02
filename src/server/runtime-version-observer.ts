import "server-only";
let observed=false;
export function observeRequestNodeVersion(){if(observed||process.env.VERCEL!=="1")return;observed=true;console.info("portfolio.request.node",process.version)}
