export declare class AppleChallenge {
    static verify: ({ identityToken }: {
        identityToken: string;
    }) => Promise<{
        appleUserId: string;
        email: string;
        emailVerified: boolean;
        isPrivateEmail: boolean;
        realUserStatus: number | undefined;
    }>;
}
export type AppleChallengeResult = Awaited<ReturnType<(typeof AppleChallenge)['verify']>>;
