export class Email {
    personalization;
    from;
    subject;
    contents;
    constructor(personalization) {
        this.#set('personalization', personalization);
    }
    From = (from) => {
        this.#set('from', from);
        this.#set('personalization', { dkim_domain: from.email.split('@')[1] });
        return { To: this.To };
    };
    To = (to) => {
        this.#set('personalization', { to: [to] });
        return { Subject: this.Subject };
    };
    Subject = (subject) => {
        this.#set('subject', subject);
        return { PlainContent: this.Content('text/plain'), HtmlContent: this.Content('text/html') };
    };
    Content = (type) => (value) => {
        this.#set('contents', { type, value });
        return { Send: this.Send };
    };
    Send = async ({ mock }) => {
        if (mock)
            return console.log(`dev: mocking a mailchannels http 202 response`);
        const send_request = new Request('https://api.mailchannels.net/tx/v1/send', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                personalizations: [this.personalization],
                from: this.from,
                subject: this.subject,
                content: [this.contents],
            }),
        });
        const { status, statusText, text } = await fetch(send_request);
        if (status !== 202)
            throw new Error(`Email API responded with ${status} ${statusText}, ${await text()}`);
    };
    #set = (target, value) => this[target] = Object.assign({}, this[target], value);
}
