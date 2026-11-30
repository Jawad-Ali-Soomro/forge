import type { Middleware } from '@forge-express/core';
export interface ForgeAuthOptions {
    secret: string;
    header?: string;
    contextKey?: string;
}
export declare function createForgeAuth(options: ForgeAuthOptions): Middleware;
