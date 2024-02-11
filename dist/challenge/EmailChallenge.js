import { codeEmailBody, footerLink } from './utils/codeEmailBody';
import { Email } from '#email.ts';
import { KV } from '#kv.ts';
export class EmailChallenge {
    store;
    config;
    email;
    username;
    static defaultOpts = {
        ttlMinutes: 15,
    };
    constructor(options, 
    /** @ignore */
    store = KV(options.kvNamespace)(`${options.actionKey}_email_challenge`), 
    /** @ignore */
    config = Object.assign(EmailChallenge.defaultOpts, options)) {
        this.store = store;
        this.config = config;
    }
    #getChallenge = async () => {
        const { value } = await this.store.get(this.email);
        return value;
    };
    #hasChallengeBeenSent = async () => {
        const challenge = await this.#getChallenge();
        return !!challenge;
    };
    #generateCode = () => {
        return crypto.getRandomValues(new Uint32Array(1))[0].toString().slice(0, 6);
    };
    #sendCodeViaEmail = (expectedCode) => {
        if (this.config.mock)
            return console.log(`dev: should send code ${expectedCode} to email ${this.email}`);
        const { dkim, from, text: t, ttlMinutes, mock } = this.config;
        const to = { email: this.email, name: this.username };
        const subject = t.subjectWithCode(expectedCode);
        const content = codeEmailBody({
            title: t.title,
            subtitle: t.subtitle,
            code: expectedCode,
            bottom: t.expiresInMinutes(ttlMinutes),
            footer: t.supportFooter(footerLink),
            preheader: t.expiresInMinutes(ttlMinutes),
        });
        return new Email(dkim).From(from).To(to).Subject(subject).HtmlContent(content).Send({ mock });
    };
    #saveChallenge = async (expectedCode) => {
        await this.store.set(this.email, { expectedCode }, { expirationTtl: this.config.ttlMinutes * 60 });
    };
    #requestChallenge = async () => {
        if (await this.#hasChallengeBeenSent() === true) {
            return 'ALREADY_SENT';
        }
        const expectedCode = this.#generateCode();
        await this.#sendCodeViaEmail(expectedCode);
        await this.#saveChallenge(expectedCode);
        return 'OK';
    };
    #verifyChallenge = async (submittedCode) => {
        const challenge = await this.#getChallenge();
        if (!challenge) {
            return 'EXPIRED';
        }
        else if (challenge.expectedCode !== submittedCode) {
            return 'INCORRECT';
        }
        else {
            return 'OK';
        }
    };
    #deleteChallenge = async () => {
        await this.store.delete(this.email);
    };
    #answerChallenge = async (submittedCode) => {
        const verificationResult = await this.#verifyChallenge(submittedCode);
        if (verificationResult === 'OK') {
            await this.#deleteChallenge();
        }
        return verificationResult;
    };
    for = (contact) => {
        if (typeof contact === 'string') {
            this.email = contact.toLowerCase();
        }
        else {
            this.email = contact.email.toLowerCase();
            this.username = contact.name;
        }
        return {
            request: this.#requestChallenge,
            answer: this.#answerChallenge,
        };
    };
}
