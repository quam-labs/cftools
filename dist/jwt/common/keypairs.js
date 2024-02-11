import { calculateJwkThumbprint, exportJWK, generateKeyPair, importJWK, } from 'jose-browser-runtime';
import { KV } from '#kv.ts';
export class KeyPairs {
    store;
    config;
    static defaultOpts = {
        keyPairOpts: { extractable: true },
        /** @default `ES256` // ideally, 'EdDSA' but not in subtlecrypto */
        keyPairAlg: 'ES256',
        /** @default 2 */
        rotationKeyCount: 2,
        /** @default `15552000` // (6 months) */
        rotationKeyTtlSec: 60 * 60 * 24 * 30 * 6,
        /** @default `86400` // (24 hours) */
        kvCacheTtlSec: 60 * 60 * 24,
    };
    constructor(kvNamespace, options, 
    /** @ignore */
    store = KV(kvNamespace)('keypairs'), 
    /** @ignore */
    config = Object.assign(KeyPairs.defaultOpts, options)) {
        this.store = store;
        this.config = config;
    }
    readStore = () => Promise.all([...Array(this.config.rotationKeyCount)]
        .map((_, index) => this.store.get(index.toString(), this.config.kvCacheTtlSec)));
    getAllValidPairsSortedNewest = async () => (await this.readStore())
        .map(({ value, metadata }) => ({ ...value, ...metadata }))
        .filter((kp) => typeof kp.publicKey === 'object'
        && typeof kp.privateKey === 'object'
        && typeof kp.expiration === 'number')
        .sort((a, b) => a.expiration - b.expiration);
    createJwk = (key) => {
        console.log(key)
        return exportJWK(key)
        .then(async (jwk) => ({
        ...jwk,
        kid: await calculateJwkThumbprint(jwk),
        alg: this.config.keyPairAlg,
    }));}
    createKeypair = () => generateKeyPair(this.config.keyPairAlg, this.config.keyPairOpts)
        .then(async ({ privateKey, publicKey }) => ({
        publicKey: await this.createJwk(privateKey),
        privateKey: await this.createJwk(publicKey),
    }));
    createAndStoreMissingKeys = async (kpList) => {
        while (kpList.length < this.config.rotationKeyCount) {
            const index = kpList.length;
            const value = await this.createKeypair();
            const previousExpiration = kpList[index - 1]?.expiration;
            const beginExpirationAfter = previousExpiration ?? Date.now();
            const expiration = beginExpirationAfter + this.config.rotationKeyTtlSec;
            const metadata = { expiration };
            console.log(value)
            console.log(expiration)

            await this.store.setWithOpts(index.toString(), value, { metadata, expiration });
            kpList.unshift({ ...value, ...metadata }); // add to the beginning (newest first)
        }
        return kpList;
    };
    getKeys = async () => this.getKeysMemo ??= await this
        .getAllValidPairsSortedNewest()
        .then(this.createAndStoreMissingKeys)
        .then((keys) => ({
        signingKey: keys[0].privateKey,
        publicKeys: keys.map(({ publicKey }) => publicKey),
    }));
    getKeysMemo;
    getJwks = async () => this.getJwksMemo ??= await this
        .getKeys()
        .then(({ publicKeys }) => ({
        keys: publicKeys.map((jwk) => ({
            ...jwk,
            key_ops: ['verify'],
            use: 'sig',
        })),
    }));
    getJwksMemo;
    getSigningKey = async () => this.getSigningKeyMemo ??= await this
        .getKeys()
        .then(async ({ signingKey }) => ({
        privateKey: await importJWK(signingKey),
        alg: signingKey.alg,
        kid: signingKey.kid,
    }));
    getSigningKeyMemo;
}
