export interface ForgeTokenSignOptions {
    expiresIn?: number;
}
export type ForgeTokenPayload = Record<string, unknown>;
export declare class ForgeTokenError extends Error {
    constructor(message: string);
}
export declare class ForgeTokenize {
    static sign(payload: ForgeTokenPayload, secret: string, options?: ForgeTokenSignOptions): string;
    static verify(token: string, secret: string): ForgeTokenPayload;
}
