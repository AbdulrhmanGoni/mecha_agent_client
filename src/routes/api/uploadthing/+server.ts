import { env } from "$env/dynamic/private";
import { ourFileRouter } from "$lib/functions/uploadthing";
import { createRouteHandler } from "uploadthing/server";
import type { RequestEvent } from "./$types";

const handlers = createRouteHandler({
    router: ourFileRouter,
    config: {
        token: env.UPLOADTHING_TOKEN,
    },
});

async function auth(e: RequestEvent) {
    const session = await e.locals.auth();

    // Incoming request headers can be immutable in some runtimes,
    // so clone the request before attaching the user's email.
    const request = new Request(e.request, {
        headers: new Headers(e.request.headers),
    });
    request.headers.set("userEmail", String(session?.user?.email));

    return handlers(request);
}

export { auth as GET, auth as POST };
