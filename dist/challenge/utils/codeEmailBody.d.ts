type Opts = {
    preheader: string;
    title: string;
    subtitle: string;
    code: string;
    bottom: string;
    footer: string;
};
export declare const footerLink: (p: {
    href: string;
    text: string;
}) => string;
export declare const codeEmailBody: (p: Opts) => string;
export {};
