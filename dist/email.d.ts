export type EmailAddress = `${string}@${string}.${string}`;
export type ContentType = 'text/html' | 'text/plain';
export type Contact = {
    email: EmailAddress;
    name?: string;
};
type EmailRequestBody = {
    personalizations: {
        to: Contact[];
        dkim_domain: string;
        dkim_selector: string;
        dkim_private_key: string;
    }[];
    from: Contact;
    subject: string;
    content: {
        type: ContentType;
        value: string;
    }[];
};
export type DKIM = {
    dkim_selector: string;
    dkim_private_key: string;
};
export declare class Email {
    #private;
    personalization: Partial<EmailRequestBody['personalizations'][number]>;
    from: EmailRequestBody['from'];
    subject: EmailRequestBody['subject'];
    contents: EmailRequestBody['content'][number];
    constructor(personalization: DKIM);
    From: (from: Contact) => {
        To: (to: Contact) => {
            Subject: (subject: string) => {
                PlainContent: (value: string) => {
                    Send: ({ mock }: {
                        mock: boolean;
                    }) => Promise<void>;
                };
                HtmlContent: (value: string) => {
                    Send: ({ mock }: {
                        mock: boolean;
                    }) => Promise<void>;
                };
            };
        };
    };
    private To;
    private Subject;
    private Content;
    private Send;
}
export type * as EmailTypes from '#email.ts';
