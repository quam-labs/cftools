import type { Jsonify } from 'type-fest'

type KVTypeMap = Record<string, { value: object; metadata: object }>

export const KV = <T extends KVTypeMap>(kv: KVNamespace) => <K extends Extract<keyof T, string>>(prefix: K) => {
  type Value = T[K]['value']
  type Metadata = T[K]['metadata']

  // in case prefix is already passed, do not add it again
  const name = (key: string) => (key.startsWith(`${prefix}:`) ? key : `${prefix}:${key}`)

  return {
    /** @template ReturnPartial by default, wraps the result in `Partial` ; use `get<false>(…)` to disable this behaviour */
    get: <ReturnPartial extends boolean = true>(key: string, cacheTtl?: number) => {
      // allows to expect accurate return type
      type ReturnValue = ReturnPartial extends true ? Partial<Jsonify<Value>> : Jsonify<Value>
      type ReturnMetadata = ReturnPartial extends true ? Partial<Jsonify<Metadata>> : Jsonify<Metadata>

      return kv.getWithMetadata<ReturnValue, ReturnMetadata>(name(key), { type: 'json', cacheTtl })
    },

    set: (key: string, value: Value, metadata?: Metadata | Jsonify<Metadata>) => {
      return kv.put(name(key), JSON.stringify(value), { metadata })
    },

    setWithOpts: (
      key: string,
      value: Value,
      options: Omit<KVNamespacePutOptions, 'metadata'> & { metadata?: Metadata | Jsonify<Metadata> },
    ) => {
      return kv.put(name(key), JSON.stringify(value), options)
    },

    delete: (key: string) => {
      return kv.delete(name(key))
    },

    list: (limit = 1000, cursor?: string) => {
      return kv.list<Partial<Metadata>>({ prefix: `${prefix}:`, limit, cursor })
    },

    prefix,
  }
}

function kvMethods<T extends KVTypeMap, K extends Extract<keyof T, string>>() {
  return KV<T>({} as KVNamespace)({} as K)
}

export type KVMethods<
  T extends KVTypeMap = any,
  K extends Extract<keyof T, string> = any,
> = ReturnType<typeof kvMethods<T, K>>
