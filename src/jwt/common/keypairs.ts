import {
  calculateJwkThumbprint,
  exportJWK,
  generateKeyPair,
  type GenerateKeyPairOptions,
  importJWK,
  type JSONWebKeySet,
  type JWK as BaseJWK,
  type KeyLike,
} from 'jose-browser-runtime'
import type { AsyncReturnType, SetRequired } from 'type-fest'

import { KV } from '#kv.ts'

type JWK = SetRequired<BaseJWK, 'kid' | 'alg'>
type KeypairsKV = Record<'keypairs', {
  value: { privateKey: JWK; publicKey: JWK }
  metadata: { expiration: number }
}>
type IKeyPair = KeypairsKV['keypairs']['value'] & KeypairsKV['keypairs']['metadata']

export class KeyPairs {
  static defaultOpts = {
    /**
     * How long is a key used for signing before it's rotated
     * @default 15552000 // 6 months
     */
    signingLifetimeSec: 60 * 60 * 24 * 30 * 6,
    /**
     * For how many rotations can a key be used for verification
     * @default 2 // recommended minimum
     */
    verifyingLifetimeFactor: 2,
    /**
     * @default 'ES256' // ideally, 'EdDSA' but not available in SubtleCrypto
     */
    keyPairAlg: 'ES256',
    /**
     * @default extractable: true // required
     */
    keyPairOpts: {
      extractable: true,
    } as GenerateKeyPairOptions,
    /**
     * @default 86400 // 24 hours
     */
    kvCacheTtlSec: 60 * 60 * 24,
  }

  constructor(
    kvNamespace: KVNamespace,
    options?: Partial<typeof KeyPairs.defaultOpts>,
    /** @ignore */
    private store = KV<KeypairsKV>(kvNamespace)('keypairs'),
    /** @ignore */
    private config = Object.assign(KeyPairs.defaultOpts, options),
  ) {}

  private readStore = () =>
    Promise.all(
      [...Array(this.config.verifyingLifetimeFactor)] // verifyingLifetimeFactor = number of keys in store
        .map((_, index) =>
          this.store.get(
            index.toString(), // keypair index = kv key ('0', '1', '2', ...)
            this.config.kvCacheTtlSec,
          )
        ),
    )

  private getAllValidKeypairs = async (): Promise<IKeyPair[]> =>
    (await this.readStore())
      .map(({ value, metadata }) => ({ ...value, ...metadata }))
      .filter((kp): kp is IKeyPair =>
        typeof kp.publicKey === 'object'
        && typeof kp.privateKey === 'object'
        && typeof kp.expiration === 'number'
      )

  private createJwk = (key: KeyLike) =>
    exportJWK(key)
      .then(async (jwk) => ({
        ...jwk,
        kid: await calculateJwkThumbprint(jwk),
        alg: this.config.keyPairAlg,
      }))

  private createKeypair = () =>
    generateKeyPair(this.config.keyPairAlg, this.config.keyPairOpts)
      .then(async ({ privateKey, publicKey }) => ({
        publicKey: await this.createJwk(privateKey),
        privateKey: await this.createJwk(publicKey),
      }))

  private createAndStoreMissingKeys = async (kpList: IKeyPair[]): Promise<IKeyPair[]> => {
    kpList.sort((a, b) => a.expiration - b.expiration) // sort keys in chronological order of expiration

    // verifyingLifetimeFactor = number of keys in store, so we create new keys until we have the right number in store
    while (kpList.length < this.config.verifyingLifetimeFactor) {
      const index = kpList.length // start at the last existing key (also the last to expire)
      const previousKey = kpList.at(index - 1)

      // keys start their signing lifetime after the last signing key expires (or now if there's none)
      const beginExpirationAfter = previousKey?.expiration ?? (Date.now() / 1000)
      const expiration = beginExpirationAfter + this.config.signingLifetimeSec

      const value = await this.createKeypair()
      const metadata = { expiration }

      await this.store.setWithOpts(index.toString(), value, { metadata, expiration })

      kpList.unshift({ ...value, ...metadata } satisfies IKeyPair) // add to the beginning (newest first)
    }

    return kpList
  }

  private getKeys = async (): Promise<{ signingKey: JWK; publicKeys: JWK[] }> =>
    this.getKeysMemo ??= await this
      .getAllValidKeypairs()
      .then(this.createAndStoreMissingKeys)
      .then((keys) => ({
        // the last key to expire is the one used for signing: at the end of its signing lifetime, it's replaced by a new key
        signingKey: keys.reduce((a, b) => (a.expiration > b.expiration ? a : b)).privateKey,
        // keys are kept it store for (n-1) more rotations after their signing lifetime (where n = verifyingLifetimeFactor)
        publicKeys: keys.map(({ publicKey }) => publicKey),
      }))
  private getKeysMemo?: AsyncReturnType<typeof this.getKeys>

  getJwks = async (): Promise<JSONWebKeySet> =>
    this.getJwksMemo ??= await this
      .getKeys()
      .then(({ publicKeys }) => ({
        keys: publicKeys.map((jwk) => ({
          ...jwk,
          key_ops: ['verify'],
          use: 'sig',
        })),
      }))
  private getJwksMemo?: AsyncReturnType<typeof this.getJwks>

  getSigningKey = async (): Promise<{ privateKey: KeyLike | Uint8Array; alg: string; kid: string }> =>
    this.getSigningKeyMemo ??= await this
      .getKeys()
      .then(async ({ signingKey }) => ({
        privateKey: await importJWK(signingKey),
        alg: signingKey.alg,
        kid: signingKey.kid,
      }))
  private getSigningKeyMemo?: AsyncReturnType<typeof this.getSigningKey>
}
