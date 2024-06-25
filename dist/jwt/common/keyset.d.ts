import { type GenerateKeyPairOptions, type JSONWebKeySet, type JWK as BaseJWK, type KeyLike } from 'jose-browser-runtime';
import type { SetRequired } from 'type-fest';
type JWK = SetRequired<BaseJWK, 'kid' | 'alg'>;
export declare class KeysetConfig {
    /**
     * You can have multiple keysets for different purposes (access, refresh, etc.)\
     * Ideal for security, and to always ensure key lifetimes are reasonably higher than token lifetimes
     *
     * NOTE: Make sure to reuse the same KeysetConfig to avoid conflicting options, name collisions, etc.\
     * Even better, reusing the same Keyset instances allows for memoization
     */
    keysetName: string;
    /**
     * How long is a key used for signing before it's rotated
     * @default 15552000 // 6 months
     */
    signingLifetimeSec: number;
    /**
     * For how many rotations can a key be used for verification
     * @default 2 // recommended minimum
     */
    verifyingLifetimeFactor: number;
    /**
     * @default 'ES256' // ideally, 'EdDSA' but not available in SubtleCrypto
     */
    keyPairAlg: string;
    /**
     * @default extractable: true // required
     */
    keyPairOpts: GenerateKeyPairOptions;
    /**
     * @default 86400 // 24 hours
     */
    kvCacheTtlSec: number;
    constructor(config: SetRequired<Partial<KeysetConfig>, 'keysetName'>);
}
export declare class Keyset {
    /** @ignore */
    private config;
    /** @ignore */
    private store;
    constructor(kvNamespace: KVNamespace, configInput: ConstructorParameters<typeof KeysetConfig>[0], 
    /** @ignore */
    config?: KeysetConfig, 
    /** @ignore */
    store?: {
        get: <ReturnPartial extends boolean = true>(key: string, cacheTtl?: number) => Promise<KVNamespaceGetWithMetadataResult<ReturnPartial extends true ? Partial<import("type-fest/source/jsonify").JsonifyObject<{
            privateKey: JWK;
            publicKey: JWK;
        }>> : import("type-fest/source/jsonify").JsonifyObject<{
            privateKey: JWK;
            publicKey: JWK;
        }>, ReturnPartial extends true ? Partial<import("type-fest/source/jsonify").JsonifyObject<{
            expiration: number;
        }>> : import("type-fest/source/jsonify").JsonifyObject<{
            expiration: number;
        }>>>;
        set: (key: string, value: {
            privateKey: JWK;
            publicKey: JWK;
        }, metadata?: {
            expiration: number;
        } | import("type-fest/source/jsonify").JsonifyObject<{
            expiration: number;
        }> | undefined) => Promise<void>;
        setWithOpts: (key: string, value: {
            privateKey: JWK;
            publicKey: JWK;
        }, options: Omit<KVNamespacePutOptions, "metadata"> & {
            metadata?: {
                expiration: number;
            } | import("type-fest/source/jsonify").JsonifyObject<{
                expiration: number;
            }> | undefined;
        }) => Promise<void>;
        delete: (key: string) => Promise<void>;
        list: (limit?: number, cursor?: string) => Promise<KVNamespaceListResult<Partial<{
            expiration: number;
        }>, string>>;
        prefix: `${string}_keyset`;
    });
    private readStore;
    private getAllValidKeypairs;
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
export {};
