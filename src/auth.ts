import genJWT from "$lib/functions/genJWT";
import serverFetchAPI from "$lib/functions/serverFetchAPI";
import verifyJWT from "$lib/functions/verifyJWT";
import { CredentialsSignin, SvelteKitAuth } from "@auth/sveltekit";
import Credentials from "@auth/sveltekit/providers/credentials";
import GitHub from "@auth/sveltekit/providers/github";
import Google from "@auth/sveltekit/providers/google";

// `code` travels in the redirect URL: short codes only, never sentences.
class SigningError extends CredentialsSignin {
    code = "unexpected_error"
    constructor(code?: string) {
        super()
        if (code) this.code = code
    }
}

function signingErrorFrom(status: number, responseBody: { code?: unknown } | null): SigningError {
    if (typeof responseBody?.code === "string" && responseBody.code) {
        return new SigningError(responseBody.code);
    }
    if (status === 400) return new SigningError("validation_failed");
    if (status === 401) return new SigningError("wrong_credentials");
    if (status === 429) return new SigningError("too_many_tries");
    return new SigningError("unexpected_error");
}

export const { handle, signIn, signOut } = SvelteKitAuth({
    trustHost: true,
    providers: [
        Credentials({
            credentials: {
                username: { label: "Username", type: "text" },
                password: { label: "Password", type: "password" },
                email: { label: "Email", type: "email" },
                intent: { label: "Intent", type: "text" },
            },
            async authorize(c) {
                const isSignUp = c.intent === "sign-up";

                const payload = isSignUp
                    ? { username: c.username, email: c.email, password: c.password, signingMethod: "credentials" }
                    : { email: c.email, password: c.password, signingMethod: "credentials" };

                let response: Response;
                try {
                    response = await serverFetchAPI({
                        path: `/api/auth/sign-${isSignUp ? "up" : "in"}`,
                        method: "POST",
                        body: JSON.stringify(payload),
                        headers: { "Content-Type": "application/json" },
                    })
                } catch (error) {
                    console.error("authorize: failed to reach the backend", error);
                    throw new SigningError("unexpected_error");
                }

                const responseBody = await response.json().catch(() => ({} as { code?: unknown }));

                if (response.status === 200) {
                    return responseBody.result;
                }

                throw signingErrorFrom(response.status, responseBody);
            },
        }),
        GitHub,
        Google,
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === 'credentials') {
                return true
            }

            let newUser = {
                username: user.name,
                email: user.email,
                avatar: user.image,
                password: account?.providerAccountId,
                signingMethod: account?.provider,
            }

            let response: Response;
            try {
                response = await serverFetchAPI({
                    path: `/api/auth/sign-up?signing-existing-user=yes`,
                    method: "POST",
                    body: JSON.stringify(newUser),
                    headers: { "Content-Type": "application/json" },
                })
            } catch (error) {
                console.error("signIn callback: failed to reach the backend", error);
                throw new SigningError("unexpected_error");
            }

            if (response.status === 200) {
                return true
            }

            const responseBody = await response.json().catch(() => ({}));
            throw signingErrorFrom(response.status, responseBody);

        },
        jwt({ token, user }) {
            const { picture, ...restToken } = token;
            return {
                ...restToken,
                name: token.name || user.name,
                avatar: restToken.avatar || picture,
            }
        },
        session({ session, token }) {
            if (token.avatar) {
                Object.assign(session.user, { avatar: token.avatar })
            }

            return session
        },
    },
    pages: {
        signIn: "/sign-in",
        error: "/sign-in",
    },
    jwt: {
        encode: async ({ token, secret }) => {
            if (token && secret) {
                return genJWT(token);
            }
            return '';
        },
        decode: async ({ token, secret }) => {
            if (token && secret) {
                return verifyJWT(token)
            }
            return null;
        },
    },
})
