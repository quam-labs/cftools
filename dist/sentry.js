// import { ExtraErrorData, RewriteFrames } from '@sentry/integrations'
import { Toucan } from 'toucan-js';
export class Sentry {
    static toucan;
    constructor() { }
    static initialize(request, env, context) {
        if (Sentry.toucan)
            return;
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
        });
    }
    static captureMessage = (message, level) => {
        console.log('message:', message, 'level:', level);
        if (!Sentry.toucan)
            console.error('Sentry not initialized');
        return Sentry.toucan?.captureMessage(message, level);
    };
    static captureException = (exception, hints) => {
        console.error(exception, hints);
        if (!Sentry.toucan)
            console.error('Sentry not initialized');
        return Sentry.toucan?.captureException(exception, hints);
    };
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
};
