const fs=require('node:fs');
const apps=Object.freeze(['taskflow','erp','wms','mes','cmms','groupware']);
const origin='http://127.0.0.1:3460',access='http://demo-access:8080/v1/';
const names=['demo-signing-key','access-service-token',...apps.map(a=>a+'-gateway-token')];
function containerMode(env=process.env){return env.PORTFOLIO_RUNTIME_MODE==='container-local'}
function configuration(env=process.env){
 if(!containerMode(env))throw Error('Container mode required');
 if(!apps.includes(env.PORTFOLIO_VISITOR_DEMO_PROJECTS))throw Error('Exactly one container app required');
 if(env.DEMO_PUBLIC_ORIGIN!==origin||env.PORTFOLIO_ACCESS_ORIGIN!==origin||env.PORTFOLIO_ACCESS_URL!==access)throw Error('Invalid container endpoints');
 for(const key of ['PORTFOLIO_DEMO_SIGNING_KEY','PORTFOLIO_SERVICE_TOKEN','PORTFOLIO_CF_ACCESS_CLIENT_ID','PORTFOLIO_CF_ACCESS_CLIENT_SECRET'])if(env[key])throw Error('Raw credentials forbidden in container mode');
 for(const [key,value]of Object.entries(env))if(value&&(/^GOOGLE_/.test(key)||/^NEXT_PUBLIC_.*(?:TOKEN|SECRET|PASSWORD|KEY|CREDENTIAL)/i.test(key)))throw Error('External credentials forbidden');
 return Object.freeze({selectedApp:env.PORTFOLIO_VISITOR_DEMO_PROJECTS,publicOrigin:origin,accessUrl:access,apiOrigins:Object.freeze(Object.fromEntries(apps.map(a=>[a,'http://'+a+'-api:8080'])))});
}
function secret(name,env=process.env){configuration(env);if(!names.includes(name)||name.endsWith('-gateway-token')&&name!==configuration(env).selectedApp+'-gateway-token')throw Error('Unknown secret');const file='/run/secrets/'+name;const info=fs.lstatSync(file);if(!info.isFile()||info.isSymbolicLink()||info.size>1024||info.size<32||fs.realpathSync(file)!==file)throw Error('Invalid secret file');const value=fs.readFileSync(file,'utf8').replace(/\r?\n$/,'');if(!new RegExp('^[A-Za-z0-9_-]{'+(name==='demo-signing-key'?'43,128':'32,512')+'}$').test(value))throw Error('Invalid secret format');return value}
function requiredSecretNames(env=process.env){return ['demo-signing-key','access-service-token',configuration(env).selectedApp+'-gateway-token']}
module.exports={apps,names,containerMode,configuration,secret,requiredSecretNames};

function rehearsalMode(env=process.env){return env.PORTFOLIO_RUNTIME_MODE==='production-rehearsal-v1'}
function rehearsalConfiguration(env=process.env){
 if(!rehearsalMode(env)||!apps.includes(env.PORTFOLIO_VISITOR_DEMO_PROJECTS))throw Error('Rehearsal mode and one app required');
 if(env.PORTFOLIO_ACCESS_ORIGIN!=='https://localhost:3461'||env.PORTFOLIO_ACCESS_URL!=='https://demo-edge:8443/v1/')throw Error('Invalid rehearsal endpoints');
 const keys=['PORTFOLIO_PRODUCTION_DEMO_SIGNING_KEY','PORTFOLIO_PRODUCTION_DEMO_OWNER_KEY','PORTFOLIO_SERVICE_TOKEN','PORTFOLIO_CF_ACCESS_CLIENT_ID','PORTFOLIO_CF_ACCESS_CLIENT_SECRET','PORTFOLIO_'+env.PORTFOLIO_VISITOR_DEMO_PROJECTS.toUpperCase()+'_DEMO_GATEWAY_TOKEN'];
 for(const name of keys)if(!/^[A-Za-z0-9_-]{32,512}$/.test(env[name]??''))throw Error('Invalid rehearsal credential');
 for(const name of keys.slice(0,2))if(!/^[A-Za-z0-9_-]{43,512}$/.test(env[name]))throw Error('Invalid rehearsal signing credential');
 if(env[keys[0]]===env[keys[1]])throw Error('Separate rehearsal keys required');
 for(const [name,value]of Object.entries(env))if(value&&(/^GOOGLE_/.test(name)||/^NEXT_PUBLIC_.*(?:TOKEN|SECRET|PASSWORD|KEY|CREDENTIAL)/i.test(name)))throw Error('External credential forbidden');
 if(env.NODE_EXTRA_CA_CERTS!=='/run/secrets/rehearsal-ca.pem')throw Error('Process CA file required');
 return{selectedApp:env.PORTFOLIO_VISITOR_DEMO_PROJECTS};
}
module.exports.rehearsalMode=rehearsalMode;module.exports.rehearsalConfiguration=rehearsalConfiguration;

function coreAuthMode(env=process.env){return env.PORTFOLIO_RUNTIME_MODE==='core-auth-rehearsal-v1'}
function coreAuthConfiguration(env=process.env){
 if(!coreAuthMode(env)||env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||env.PORTFOLIO_VISITOR_DEMO_PROJECTS||env.PORTFOLIO_ACCESS_ORIGIN!=='https://localhost:3461'||env.PORTFOLIO_ACCESS_URL!=='https://demo-edge:8443/v1/'||env.NODE_EXTRA_CA_CERTS!=='/run/secrets/rehearsal-ca.pem')throw Error('Invalid isolated core fixture');
 for(const name of ['PORTFOLIO_SERVICE_TOKEN','PORTFOLIO_CF_ACCESS_CLIENT_ID','PORTFOLIO_CF_ACCESS_CLIENT_SECRET'])if(!/^[A-Za-z0-9_-]{32,512}$/.test(env[name]??''))throw Error('Core fixture credential required');
 for(const [name,value]of Object.entries(env))if(value&&(/^GOOGLE_/.test(name)||/^NEXT_PUBLIC_.*(?:TOKEN|SECRET|PASSWORD|KEY|CREDENTIAL)/i.test(name)||/_DEMO_GATEWAY_TOKEN$/.test(name)||['PORTFOLIO_DEMO_SIGNING_KEY','PORTFOLIO_PRODUCTION_DEMO_SIGNING_KEY','PORTFOLIO_PRODUCTION_DEMO_OWNER_KEY'].includes(name)))throw Error('Unrelated credential forbidden');
}
module.exports.coreAuthMode=coreAuthMode;module.exports.coreAuthConfiguration=coreAuthConfiguration;
