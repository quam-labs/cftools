// import { ExtraErrorData, RewriteFrames } from '@sentry/integrations'
import { Toucan } from 'toucan-js'

export class Sentry {
  private static toucan: Toucan | undefined

  private constructor() {}

  public static initialize(
    request: Request | undefined,
    env: BaseBindings,
    context: ExecutionContext | DurableObjectState | undefined,
  ) {
    if (Sentry.toucan) return

    Sentry.toucan = new Toucan({
      dsn: env.SENTRY_DSN,
      environment: env.WORKER_BASE_NAME,
      request,
      context,
      requestDataOptions,
      sampleRate: 1.0,
      tracesSampleRate: 1.0,
      enableTracing: true,
      maxBreadcrumbs: 500,
      maxValueLength: 2000,
      normalizeDepth: 10,
      normalizeMaxBreadth: 5000,
      integrations: [
        // new RewriteFrames({ prefix: 'app://', iteratee: (frame) => ({ ...frame, filename: '/index.js' }) }),
        // new ExtraErrorData({ depth: 10 }),
      ],
    })
  }

  public static captureMessage: ToucanFn<'captureMessage'> = (message, level) => {
    console.log('message:', message, 'level:', level)

    if (!Sentry.toucan) console.error('Sentry not initialized')
    return Sentry.toucan?.captureMessage(message, level)
  }

  public static captureException: ToucanFn<'captureException'> = (exception, hints) => {
    console.error(exception, hints)

    if (!Sentry.toucan) console.error('Sentry not initialized')
    return Sentry.toucan?.captureException(exception, hints)
  }
}

type ToucanFn<T extends keyof Toucan> = (...params: Parameters<Toucan[T]>) => ReturnType<Toucan[T]> | undefined

export interface BaseBindings {
  ENVIRONMENT: string
  SENTRY_DSN: string
  WORKER_BASE_NAME: string
}

const requestDataOptions = {
  allowedSearchParams: /(.*)/,
  allowedHeaders: [
    'user-agent',
    'cf-challenge',
    'accept-encoding',
    'accept-language',
    'content-length',
    'content-type',
    'x-real-ip',
    'cf-ray',
    'host',
  ],
}
