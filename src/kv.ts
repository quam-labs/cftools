import type { Jsonify } from 'type-fest'

type INamespace<T> = {
  [key in keyof T]: {
    Value: object
    Metadata: object
  }
}

export const KV = <I extends INamespace<I>, J extends keyof I>(kv: KVNamespace, cat: Lowercase<J & string>) => {
  type Value = I[J]['Value']
  type Metadata = I[J]['Metadata']

  // in case prefix is already passed, do not add it again
  const name = (key: string) => (key.startsWith(`${cat}:`) ? key : `${cat}:${key}`)

  return {
    get: <T = false>(key: string, cacheTtl?: number) => {
      // allows to expect accurate return type
      type RV = T extends true ? Value : Partial<Value>
      type RM = T extends true ? Metadata : Partial<Metadata>

      return kv.getWithMetadata<Jsonify<RV>, Jsonify<RM>>(name(key), { type: 'json', cacheTtl })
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
      return kv.list<Partial<Metadata>>({ prefix: `${cat}:`, limit, cursor })
    },
    prefix: cat,
  }
}

export type KVType<I extends INamespace<I> = any, J extends keyof I = any> = ReturnType<typeof KV<I, J>>
