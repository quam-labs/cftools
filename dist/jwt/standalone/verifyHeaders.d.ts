import { type JSONWebKeySet, type JWTPayload } from 'jose-browser-runtime';
export declare function verifyHeaders(jwks: JSONWebKeySet, headers: Headers, options: {
    issuer?: string;
    audience?: string;
    claims?: string[];
}): Promise<[JWTPayload, undefined] | [undefined, Error]>;
