/// <reference types="@cloudflare/workers-types/experimental" />
import type { Keyset } from '../../jwt/common/keyset';
declare const defaultOpts: {
    /** @default `86400` // (24 hours) */
    maxAge: number;
};
export declare function serveJwks(keyset: Keyset, options?: Partial<typeof defaultOpts>): Promise<Response>;
export {};
