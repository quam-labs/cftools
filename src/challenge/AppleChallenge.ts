import { createRemoteJWKSet, type JWTPayload, jwtVerify } from 'jose-browser-runtime'
import type { Merge } from 'type-fest'

export class AppleChallenge {
  static verify = async ({ identityToken }: { identityToken: string }) => {
    const { payload } = await jwtVerify(
      identityToken,
      createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys')),
      {
        algorithms: ['RS256'],
        issuer: 'https://appleid.apple.com',
        maxTokenAge: '1 hour',
        requiredClaims: [
          'aud',
          'exp',
          'sub',
          'email',
          'email_verified',
          'is_private_email',
          'auth_time',
        ],
      },
    )

    const { sub, email, email_verified, is_private_email, real_user_status } = payload as ParsedIdentityToken

    return {
      appleUserId: sub,
      email,
      emailVerified: typeof email_verified === 'boolean' ? email_verified : email_verified === 'true',
      isPrivateEmail: typeof is_private_email === 'boolean' ? is_private_email : is_private_email === 'true',
      realUserStatus: real_user_status,
    }
  }
}

export type AppleChallengeResult = Awaited<ReturnType<(typeof AppleChallenge)['verify']>>

type ParsedIdentityToken = Merge<JWTPayload, {
  /** @example "https://appleid.apple.com" */
  iss: string
  /** @example "com.quamapp.DevelopmentClient" */
  aud: string
  /** @example 1698149086 */
  exp: number
  /** @example 1698062686 */
  iat: number
  /** @example "001060.ae40d5a748c94f7c8a2079dead0537e1.1204 */
  sub: string
  /** @example "6Jmxi4Ue6m8yg6Apz-dAjA" */
  c_hash: string
  /** @example "qprj5tnsjs@privaterelay" */
  email: string
  /** @example "true" */
  email_verified: string | boolean
  /** @example "true" */
  is_private_email: string | boolean
  /** @example 1698062686 */
  auth_time: number
  /** @example true */
  nonce_supported: boolean
  /** @example 2 */
  real_user_status?: number
}>
