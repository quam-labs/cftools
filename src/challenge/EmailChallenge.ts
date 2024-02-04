import type { EmptyObject, SetOptional } from 'type-fest'

import { codeEmailBody, footerLink } from './utils/codeEmailBody'

import { Email, type EmailTypes } from '#email.ts'
import { KV } from '#kv.ts'

type ChallengesKV = Record<string, {
  value: { expectedCode: string }
  metadata: EmptyObject
}>

export type EmailChallengeOptions = {
  /** This ensures that challenges for different actions don't interfere with each other
   * @example `login`, `reset_password`, `confirm_deletion`, `…` */
  actionKey: string
  ttlMinutes: number

  kvNamespace: KVNamespace
  from: EmailTypes.Contact
  dkim: EmailTypes.DKIM
  mock: boolean

  text: {
    subjectWithCode: (code: string) => string
    expiresInMinutes: (minutes: number) => string
    supportFooter: (createLink: typeof footerLink) => string
    title: string
    subtitle: string
  }
}

export class EmailChallenge {
  private email: EmailTypes.EmailAddress
  private username?: string

  static defaultOpts = {
    ttlMinutes: 15,
  } satisfies Partial<EmailChallengeOptions>

  constructor(
    options: SetOptional<EmailChallengeOptions, keyof typeof EmailChallenge.defaultOpts>,
    /** @ignore */
    private store = KV<ChallengesKV>(options.kvNamespace)(`${options.actionKey}_email_challenge`),
    /** @ignore */
    private config = Object.assign(EmailChallenge.defaultOpts, options),
  ) {}

  #getChallenge = async () => {
    const { value } = await this.store.get(this.email)
    return value
  }

  #hasChallengeBeenSent = async () => {
    const challenge = await this.#getChallenge()
    return !!challenge
  }

  #generateCode = () => {
    return crypto.getRandomValues(new Uint32Array(1))[0]!.toString().slice(0, 6)
  }

  #sendCodeViaEmail = (expectedCode: string) => {
    if (this.config.mock) return console.log(`dev: should send code ${expectedCode} to email ${this.email}`)

    const { dkim, from, text: t, ttlMinutes, mock } = this.config

    const to = { email: this.email, name: this.username }
    const subject = t.subjectWithCode(expectedCode)

    const content = codeEmailBody({
      title: t.title,
      subtitle: t.subtitle,
      code: expectedCode,
      bottom: t.expiresInMinutes(ttlMinutes),
      footer: t.supportFooter(footerLink),
      preheader: t.expiresInMinutes(ttlMinutes),
    })

    return new Email(dkim).From(from).To(to).Subject(subject).HtmlContent(content).Send({ mock })
  }

  #saveChallenge = async (expectedCode: string) => {
    await this.store.set(this.email, { expectedCode }, { expirationTtl: this.config.ttlMinutes * 60 })
  }

  #requestChallenge = async () => {
    if (await this.#hasChallengeBeenSent() === true) {
      return 'ALREADY_SENT'
    }

    const expectedCode = this.#generateCode()

    await this.#sendCodeViaEmail(expectedCode)
    await this.#saveChallenge(expectedCode)

    return 'OK'
  }

  #verifyChallenge = async (submittedCode: string) => {
    const challenge = await this.#getChallenge()
    if (!challenge) {
      return 'EXPIRED'
    } else if (challenge.expectedCode !== submittedCode) {
      return 'INCORRECT'
    } else {
      return 'OK'
    }
  }

  #deleteChallenge = async () => {
    await this.store.delete(this.email)
  }

  #answerChallenge = async (submittedCode: string) => {
    const verificationResult = await this.#verifyChallenge(submittedCode)

    if (verificationResult === 'OK') {
      await this.#deleteChallenge()
    }

    return verificationResult
  }

  for = (contact: EmailTypes.EmailAddress | EmailTypes.Contact) => {
    if (typeof contact === 'string') {
      this.email = contact.toLowerCase() as EmailTypes.EmailAddress
    } else {
      this.email = contact.email.toLowerCase() as EmailTypes.EmailAddress
      this.username = contact.name
    }
    return {
      request: this.#requestChallenge,
      answer: this.#answerChallenge,
    }
  }
}

export type { EmailTypes }
