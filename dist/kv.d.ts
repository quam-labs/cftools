/// <reference types="@cloudflare/workers-types/experimental" />
import type { Jsonify } from 'type-fest';
type KVTypeMap = Record<string, {
    value: object;
    metadata: object;
}>;
export declare const KV: <T extends KVTypeMap>(kv: KVNamespace) => <K extends Extract<keyof T, string>>(prefix: K) => {
    /** @template ReturnPartial by default, wraps the result in `Partial` ; use `get<false>(…)` to disable this behaviour */
    get: <ReturnPartial extends boolean = true>(key: string, cacheTtl?: number) => Promise<KVNamespaceGetWithMetadataResult<ReturnPartial extends true ? Partial<Jsonify<T[K]["value"]>> : Jsonify<T[K]["value"]>, ReturnPartial extends true ? Partial<Jsonify<T[K]["metadata"]>> : Jsonify<T[K]["metadata"]>>>;
    set: (key: string, value: T[K]["value"], metadata?: T[K]["metadata"] | Jsonify<T[K]["metadata"]> | undefined) => Promise<void>;
    setWithOpts: (key: string, value: T[K]["value"], options: Omit<KVNamespacePutOptions, "metadata"> & {
        metadata?: T[K]["metadata"] | Jsonify<T[K]["metadata"]> | undefined;
    }) => Promise<void>;
    delete: (key: string) => Promise<void>;
    list: (limit?: number, cursor?: string) => Promise<KVNamespaceListResult<Partial<T[K]["metadata"]>, string>>;
    prefix: K;
};
declare function kvMethods<T extends KVTypeMap, K extends Extract<keyof T, string>>(): {
    /** @template ReturnPartial by default, wraps the result in `Partial` ; use `get<false>(…)` to disable this behaviour */
    get: <ReturnPartial extends boolean = true>(key: string, cacheTtl?: number | undefined) => Promise<KVNamespaceGetWithMetadataResult<ReturnPartial extends true ? Partial<Jsonify<T[K]["value"]>> : Jsonify<T[K]["value"]>, ReturnPartial extends true ? Partial<Jsonify<T[K]["metadata"]>> : Jsonify<T[K]["metadata"]>>>;
    set: (key: string, value: T[K]["value"], metadata?: T[K]["metadata"] | Jsonify<T[K]["metadata"]> | undefined) => Promise<void>;
    setWithOpts: (key: string, value: T[K]["value"], options: Omit<KVNamespacePutOptions, "metadata"> & {
        metadata?: T[K]["metadata"] | Jsonify<T[K]["metadata"]> | undefined;
    }) => Promise<void>;
    delete: (key: string) => Promise<void>;
    list: (limit?: number, cursor?: string | undefined) => Promise<KVNamespaceListResult<Partial<T[K]["metadata"]>, string>>;
    prefix: K;
};
export type KVMethods<T extends KVTypeMap = any, K extends Extract<keyof T, string> = any> = ReturnType<typeof kvMethods<T, K>>;
export {};
