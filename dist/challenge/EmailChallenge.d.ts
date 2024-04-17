/// <reference types="@cloudflare/workers-types/experimental" />
import type { EmptyObject, SetOptional } from 'type-fest';
import { footerLink } from './utils/codeEmailBody';
import { type EmailTypes } from '../email';
export type EmailChallengeOptions = {
    /** This ensures that challenges for different actions don't interfere with each other
     * @example `login`, `reset_password`, `confirm_deletion`, `…` */
    actionKey: string;
    ttlMinutes: number;
    kvNamespace: KVNamespace;
    from: EmailTypes.Contact;
    dkim: EmailTypes.DKIM;
    mock: boolean;
    text: {
        subjectWithCode: (code: string) => string;
        expiresInMinutes: (minutes: number) => string;
        supportFooter: (createLink: typeof footerLink) => string;
        title: string;
        subtitle: string;
    };
};
export declare class EmailChallenge {
    #private;
    /** @ignore */
    private store;
    /** @ignore */
    private config;
    private email;
    private username?;
    static defaultOpts: {
        ttlMinutes: number;
    };
    constructor(options: SetOptional<EmailChallengeOptions, keyof typeof EmailChallenge.defaultOpts>, 
    /** @ignore */
    store?: {
        get: <ReturnPartial extends boolean = true>(key: string, cacheTtl?: number | undefined) => Promise<KVNamespaceGetWithMetadataResult<ReturnPartial extends true ? Partial<import("type-fest/source/jsonify").JsonifyObject<{
            expectedCode: string;
        }>> : import("type-fest/source/jsonify").JsonifyObject<{
            expectedCode: string;
        }>, ReturnPartial extends true ? Partial<import("type-fest/source/jsonify").JsonifyObject<{}>> : import("type-fest/source/jsonify").JsonifyObject<{}>>>;
        set: (key: string, value: {
            expectedCode: string;
        }, metadata?: EmptyObject | import("type-fest/source/jsonify").JsonifyObject<{}> | undefined) => Promise<void>;
        setWithOpts: (key: string, value: {
            expectedCode: string;
        }, options: Omit<KVNamespacePutOptions, "metadata"> & {
            metadata?: EmptyObject | import("type-fest/source/jsonify").JsonifyObject<{}> | undefined;
        }) => Promise<void>;
        delete: (key: string) => Promise<void>;
        list: (limit?: number, cursor?: string | undefined) => Promise<KVNamespaceListResult<Partial<EmptyObject>, string>>;
        prefix: `${string}_email_challenge`;
    }, 
    /** @ignore */
    config?: {
        ttlMinutes: number;
    } & {
        actionKey: string;
        kvNamespace: KVNamespace<string>;
        from: EmailTypes.Contact;
        dkim: EmailTypes.DKIM;
        mock: boolean;
        text: {
            subjectWithCode: (code: string) => string;
            expiresInMinutes: (minutes: number) => string;
            supportFooter: (createLink: (p: {
                href: string;
                text: string;
            }) => string) => string;
            title: string;
            subtitle: string;
        };
        ttlMinutes?: number | undefined;
    });
    for: (contact: EmailTypes.EmailAddress | EmailTypes.Contact) => {
        request: () => Promise<"ALREADY_SENT" | "OK">;
        answer: (submittedCode: string) => Promise<"OK" | "EXPIRED" | "INCORRECT">;
    };
}
export type { EmailTypes };
