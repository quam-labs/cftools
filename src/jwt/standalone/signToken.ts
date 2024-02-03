import { type JWTPayload, type KeyLike, SignJWT } from 'jose-browser-runtime'

export async function getSignedToken(
  { privateKey, alg, kid }: { privateKey: KeyLike | Uint8Array; alg: string; kid: string },
  options: {
    subject: string
    expirationTime: string | number | Date
    issuer?: string
    audience?: string
  },
  payload?: JWTPayload,
): Promise<string> {
  const signedJwt = new SignJWT(payload)
    .setProtectedHeader({ typ: 'JWT', alg, kid })
    .setSubject(options.subject)
    .setExpirationTime(options.expirationTime)
    .setIssuedAt()

  if (options.issuer) signedJwt.setIssuer(options.issuer)
  if (options.audience) signedJwt.setAudience(options.audience)

  return signedJwt.sign(privateKey)
}
