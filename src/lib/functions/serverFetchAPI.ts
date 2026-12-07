import { SERVER_HOST } from "$env/static/private";
import type { Cookies } from "@sveltejs/kit";

type ServerFetchAPIOptions = {
    path: string;
    method?: HTTPRequestMethod;
    body?: RequestInit["body"];
    headers?: Record<string, string>;
    cookies?: Cookies;
}

const sessionCookieNames = [
    "__Secure-authjs.session-token",
    "authjs.session-token",
];

export default async function serverFetchAPI(options: ServerFetchAPIOptions) {
    const jwt = sessionCookieNames
        .map((name) => options.cookies?.get(name))
        .find(Boolean);

    const headers = new Headers(options.headers)

    if (jwt) {
        headers.set("Authorization", `Bearer ${jwt}`)
    }

    return await fetch(`${SERVER_HOST}${options.path}`, {
        headers,
        method: options.method,
        body: options.body,
    });
};
