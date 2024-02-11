import { createLocalJWKSet, jwtVerify } from 'jose-browser-runtime';
export async function verifyHeaders(jwks, headers, options) {
    try {
        const JWT = headers.get('authorization')?.replace('Bearer ', '');
        if (!JWT)
            throw new Error('Missing JWT header');
        const { payload } = await jwtVerify(JWT, createLocalJWKSet(jwks), {
            typ: 'JWT',
            requiredClaims: ['iat', 'exp', 'sub'].concat(options.claims ?? []),
            audience: options.audience,
            issuer: options.issuer,
        });
        if (!payload)
            throw new Error('Unable to verify JWT');
        return [payload, undefined];
    }
    catch (error) {
        return [undefined, error];
    }
}
