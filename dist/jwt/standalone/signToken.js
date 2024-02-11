import { SignJWT } from 'jose-browser-runtime';
export async function signToken({ privateKey, alg, kid }, options, payload) {
    const signedJwt = new SignJWT(payload)
        .setProtectedHeader({ typ: 'JWT', alg, kid })
        .setSubject(options.subject)
        .setExpirationTime(options.expirationTime)
        .setIssuedAt();
    if (options.issuer)
        signedJwt.setIssuer(options.issuer);
    if (options.audience)
        signedJwt.setAudience(options.audience);
    return signedJwt.sign(privateKey);
}
