import { dev } from "$app/environment";
import { SERVER_HOST } from "$env/static/private";
import { handler } from "@mecha_agent_inference_client/sveltekit/server";

export const fallback = handler({
    serverHost: dev ? SERVER_HOST : undefined
})
