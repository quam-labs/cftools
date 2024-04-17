/// <reference types="@cloudflare/workers-types/experimental" />
import { Toucan } from 'toucan-js';
export declare class Sentry {
    private static toucan;
    private constructor();
    static initialize(request: Request | undefined, env: BaseBindings, context: ExecutionContext | DurableObjectState | undefined): void;
    static captureMessage: ToucanFn<'captureMessage'>;
    static captureException: ToucanFn<'captureException'>;
}
type ToucanFn<T extends keyof Toucan> = (...params: Parameters<Toucan[T]>) => ReturnType<Toucan[T]> | undefined;
export interface BaseBindings {
    ENVIRONMENT: string;
    SENTRY_DSN: string;
    WORKER_BASE_NAME: string;
}
export {};
