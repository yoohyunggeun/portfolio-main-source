export const apps: readonly string[];
export const names: readonly string[];
export function containerMode(env?:NodeJS.ProcessEnv):boolean;
export function configuration(env?:NodeJS.ProcessEnv):{selectedApp:string;publicOrigin:string;accessUrl:string;apiOrigins:Record<string,string>};
export function secret(name:string,env?:NodeJS.ProcessEnv):string;

export function requiredSecretNames(env?:NodeJS.ProcessEnv):string[];

export function rehearsalMode(env?:NodeJS.ProcessEnv):boolean;
export function rehearsalConfiguration(env?:NodeJS.ProcessEnv):{selectedApp:string};

export function coreAuthMode(env?:NodeJS.ProcessEnv):boolean;
export function coreAuthConfiguration(env?:NodeJS.ProcessEnv):void;
