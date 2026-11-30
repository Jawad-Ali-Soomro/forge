export interface ForgeEncryptOptions {
    N?: number;
    r?: number;
    p?: number;
    keyLength?: number;
    saltLength?: number;
}
export declare class ForgeEncrypt {
    static hash(password: string, options?: ForgeEncryptOptions): Promise<string>;
    static compare(password: string, stored: string): Promise<boolean>;
    static verify(password: string, stored: string): Promise<boolean>;
}
