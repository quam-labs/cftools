export type EmailAddress = `${string}@${string}.${string}`
export type ContentType = 'text/html' | 'text/plain'
export type Contact = { email: EmailAddress; name?: string }

type EmailRequestBody = {
  personalizations: {
    to: Contact[]
    dkim_domain: string
    dkim_selector: string
    dkim_private_key: string
  }[]
  from: Contact
  subject: string
  content: { type: ContentType; value: string }[]
}

export type DKIM = { dkim_selector: string; dkim_private_key: string }

export class Email {
  personalization: Partial<EmailRequestBody['personalizations'][number]>
  from: EmailRequestBody['from']
  subject: EmailRequestBody['subject']
  contents: EmailRequestBody['content'][number]

  constructor(personalization: DKIM) {
    this.#set('personalization', personalization)
  }

  From = (from: Contact) => {
    this.#set('from', from)
    this.#set('personalization', { dkim_domain: from.email.split('@')[1] })
    return { To: this.To }
  }

  private To = (to: Contact) => {
    this.#set('personalization', { to: [to] })
    return { Subject: this.Subject }
  }

  private Subject = (subject: string) => {
    this.#set('subject', subject)
    return { PlainContent: this.Content('text/plain'), HtmlContent: this.Content('text/html') }
  }

  private Content = (type: ContentType) => (value: string) => {
    this.#set('contents', { type, value })
    return { Send: this.Send }
  }

  private Send = async ({ mock }: { mock: boolean }) => {
    if (mock) return console.log(`dev: mocking a mailchannels http 202 response`)

    const send_request = new Request('https://api.mailchannels.net/tx/v1/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(
        {
          personalizations: [this.personalization as EmailRequestBody['personalizations'][number]],
          from: this.from,
          subject: this.subject,
          content: [this.contents],
        } satisfies EmailRequestBody,
      ),
    })

    const { status, statusText, text } = await fetch(send_request)
    if (status !== 202) throw new Error(`Email API responded with ${status} ${statusText}, ${await text()}`)
  }

  #set = <T extends keyof this>(target: T, value: this[T]) => this[target] = Object.assign({}, this[target], value)
}

export type * as EmailTypes from '#email.ts'
