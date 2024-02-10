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
    keyPairOpts: { extractable: true } as GenerateKeyPairOptions,
    /** @default `ES256` // ideally, 'EdDSA' but not in subtlecrypto */
    keyPairAlg: 'ES256',
    /** @default 2 */
    rotationKeyCount: 2,
    /** @default `15552000` // (6 months) */
    rotationKeyTtlSec: 60 * 60 * 24 * 30 * 6,
    /** @default `86400` // (24 hours) */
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
      [...Array(this.config.rotationKeyCount)]
        .map((_, index) => this.store.get(index.toString(), this.config.kvCacheTtlSec)),
    )

  private getAllValidPairsSortedNewest = async (): Promise<IKeyPair[]> =>
    (await this.readStore())
      .map(({ value, metadata }) => ({ ...value, ...metadata }))
      .filter((kp): kp is IKeyPair =>
        typeof kp.publicKey === 'object'
        && typeof kp.privateKey === 'object'
        && typeof kp.expiration === 'number'
      )
      .sort((a, b) => a.expiration - b.expiration)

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
    while (kpList.length < this.config.rotationKeyCount) {
      const index = kpList.length

      const value = await this.createKeypair()

      const previousExpiration = kpList[index - 1]?.expiration
      const beginExpirationAfter = previousExpiration ?? Date.now()

      const expiration = beginExpirationAfter + this.config.rotationKeyTtlSec
      const metadata = { expiration }

      await this.store.setWithOpts(index.toString(), value, { metadata, expiration })

      kpList.unshift({ ...value, ...metadata } satisfies IKeyPair) // add to the beginning (newest first)
    }
    return kpList
  }

  private getKeys = async (): Promise<{ signingKey: JWK; publicKeys: JWK[] }> =>
    this.getKeysMemo ??= await this
      .getAllValidPairsSortedNewest()
      .then(this.createAndStoreMissingKeys)
      .then((keys) => ({
        signingKey: keys[0]!.privateKey,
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
