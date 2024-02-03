import type { KeyPairs } from '#jwt/common/keypairs.ts'

const defaultOpts = {
  /** @default `86400` // (24 hours) */
  maxAge: 60 * 60 * 24,
}

export async function serveJwks(
  keypairs: KeyPairs,
  options?: Partial<typeof defaultOpts>,
): Promise<Response> {
  const { maxAge } = Object.assign(defaultOpts, options)
  const jwks = await keypairs.getJwks()
  return new Response(
    JSON.stringify(jwks, null, 2),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${maxAge}, must-revalidate, no-transform`,
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
    },
  )
}
