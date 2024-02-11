import { createRemoteJWKSet, jwtVerify } from 'jose-browser-runtime';
export class AppleChallenge {
    static verify = async ({ identityToken }) => {
        const { payload } = await jwtVerify(identityToken, createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys')), {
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
        });
        const { sub, email, email_verified, is_private_email, real_user_status } = payload;
        return {
            appleUserId: sub,
            email,
            emailVerified: typeof email_verified === 'boolean' ? email_verified : email_verified === 'true',
            isPrivateEmail: typeof is_private_email === 'boolean' ? is_private_email : is_private_email === 'true',
            realUserStatus: real_user_status,
        };
    };
}
