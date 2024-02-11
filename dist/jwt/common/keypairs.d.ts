/// <reference types="@cloudflare/workers-types" />
import { type GenerateKeyPairOptions, type JSONWebKeySet, type KeyLike } from 'jose-browser-runtime';
export declare class KeyPairs {
    /** @ignore */
    private store;
    /** @ignore */
    private config;
    static defaultOpts: {
        keyPairOpts: GenerateKeyPairOptions;
        /** @default `ES256` // ideally, 'EdDSA' but not in subtlecrypto */
        keyPairAlg: string;
        /** @default 2 */
        rotationKeyCount: number;
        /** @default `15552000` // (6 months) */
        rotationKeyTtlSec: number;
        /** @default `86400` // (24 hours) */
        kvCacheTtlSec: number;
    };
    constructor(kvNamespace: KVNamespace, options?: Partial<typeof KeyPairs.defaultOpts>, 
    /** @ignore */
    store?: {
        get: <ReturnPartial extends boolean = true>(key: string, cacheTtl?: number | undefined) => Promise<KVNamespaceGetWithMetadataResult<ReturnPartial extends true ? Partial<import("type-fest/source/jsonify").JsonifyObject<{
            privateKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
            publicKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
        }>> : import("type-fest/source/jsonify").JsonifyObject<{
            privateKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
            publicKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
        }>, ReturnPartial extends true ? Partial<import("type-fest/source/jsonify").JsonifyObject<{
            expiration: number;
        }>> : import("type-fest/source/jsonify").JsonifyObject<{
            expiration: number;
        }>>>;
        set: (key: string, value: {
            privateKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
            publicKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
        }, metadata?: {
            expiration: number;
        } | import("type-fest/source/jsonify").JsonifyObject<{
            expiration: number;
        }> | undefined) => Promise<void>;
        setWithOpts: (key: string, value: {
            privateKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
            publicKey: {
                [x: string]: unknown;
                crv?: string | undefined;
                d?: string | undefined;
                dp?: string | undefined;
                dq?: string | undefined;
                e?: string | undefined;
                ext?: boolean | undefined;
                k?: string | undefined;
                key_ops?: string[] | undefined;
                kty?: string | undefined;
                n?: string | undefined;
                oth?: {
                    d?: string | undefined;
                    r?: string | undefined;
                    t?: string | undefined;
                }[] | undefined;
                p?: string | undefined;
                q?: string | undefined;
                qi?: string | undefined;
                use?: string | undefined;
                x?: string | undefined;
                y?: string | undefined;
                x5c?: string[] | undefined;
                x5t?: string | undefined;
                'x5t#S256'?: string | undefined;
                x5u?: string | undefined;
                kid: string;
                alg: string;
            };
        }, options: Omit<KVNamespacePutOptions, "metadata"> & {
            metadata?: {
                expiration: number;
            } | import("type-fest/source/jsonify").JsonifyObject<{
                expiration: number;
            }> | undefined;
        }) => Promise<void>;
        delete: (key: string) => Promise<void>;
        list: (limit?: number, cursor?: string | undefined) => Promise<KVNamespaceListResult<Partial<{
            expiration: number;
        }>, string>>;
        prefix: "keypairs";
    }, 
    /** @ignore */
    config?: {
        keyPairOpts: GenerateKeyPairOptions;
        /** @default `ES256` // ideally, 'EdDSA' but not in subtlecrypto */
        keyPairAlg: string;
        /** @default 2 */
        rotationKeyCount: number;
        /** @default `15552000` // (6 months) */
        rotationKeyTtlSec: number;
        /** @default `86400` // (24 hours) */
        kvCacheTtlSec: number;
    } & Partial<{
        keyPairOpts: GenerateKeyPairOptions;
        /** @default `ES256` // ideally, 'EdDSA' but not in subtlecrypto */
        keyPairAlg: string;
        /** @default 2 */
        rotationKeyCount: number;
        /** @default `15552000` // (6 months) */
        rotationKeyTtlSec: number;
        /** @default `86400` // (24 hours) */
        kvCacheTtlSec: number;
    }>);
    private readStore;
    private getAllValidPairsSortedNewest;
    private createJwk;
    private createKeypair;
    private createAndStoreMissingKeys;
    private getKeys;
    private getKeysMemo?;
    getJwks: () => Promise<JSONWebKeySet>;
    private getJwksMemo?;
    getSigningKey: () => Promise<{
        privateKey: KeyLike | Uint8Array;
        alg: string;
        kid: string;
    }>;
    private getSigningKeyMemo?;
}
