import { type CanActivate, type ExecutionContext } from '@forge-express/core';
export declare class ForgeAuthGuard implements CanActivate {
    private readonly secret;
    private readonly options;
    constructor(secret: string, options?: {
        header?: string;
        contextKey?: string;
    });
    canActivate(context: ExecutionContext): boolean;
}
export declare function createForgeAuthGuard(secret: string, options?: {
    header?: string;
    contextKey?: string;
}): ForgeAuthGuard;
