const KV = (kv) => (prefix) => {
  const name = (key) => key.startsWith(`${prefix}:`) ? key : `${prefix}:${key}`;
  return {
    /** @template ReturnPartial by default, wraps the result in `Partial` ; use `get<false>(…)` to disable this behaviour */
    get: (key, cacheTtl) => {
      return kv.getWithMetadata(name(key), { type: "json", cacheTtl });
    },
    set: (key, value, metadata) => {
      return kv.put(name(key), JSON.stringify(value), { metadata });
    },
    setWithOpts: (key, value, options) => {
      return kv.put(name(key), JSON.stringify(value), options);
    },
    delete: (key) => {
      return kv.delete(name(key));
    },
    list: (limit = 1e3, cursor) => {
      return kv.list({ prefix: `${prefix}:`, limit, cursor });
    },
    prefix
  };
};
function kvMethods() {
  return KV({})({});
}
export {
  KV
};
