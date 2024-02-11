import { type JWTPayload, type KeyLike } from 'jose-browser-runtime';
export declare function signToken({ privateKey, alg, kid }: {
    privateKey: KeyLike | Uint8Array;
    alg: string;
    kid: string;
}, options: {
    subject: string;
    expirationTime: string | number | Date;
    issuer?: string;
    audience?: string;
}, payload?: JWTPayload): Promise<string>;
