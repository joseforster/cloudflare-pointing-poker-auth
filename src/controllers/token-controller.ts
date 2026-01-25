import { errorPage } from "../pages/error-page";
import { SignJWT } from "jose"
import { getKey } from "../models/keys-manager";

export async function tokenController(request: Request, env: Env): Promise<Response> {
    let url = new URL(request.url);

    let code = url.searchParams.get("code");

    if (!code) {
        return new Response(errorPage("No Code found", "Missing Code parameter."), {
            headers: { "content-type": "text/html;charset=UTF-8" },
            status: 400
        });
    }

    let state = url.searchParams.get("state");

    if (!state) {
        return new Response(errorPage("No State found", "Missing State parameter."), {
            headers: { "content-type": "text/html;charset=UTF-8" },
            status: 400
        });
    }

    let tokenCodeManager = env.TOKEN_CODE_MANAGER.getByName("A");

    if (await !tokenCodeManager.doesCodeMatch(state, code)) {
        return new Response(errorPage("Invalid Code", "The code is valid."), {
            headers: { "content-type": "text/html;charset=UTF-8" },
            status: 401
        });
    }

    let privateKey = await getKey(await env.PRIVATE_KEY.get());

    const jwt = await new SignJWT({
        sub: "auth.joseforster",
        email: "auth@joseforster.com",
        iss: new URL(request.url).origin,
        aud: "auth",
    })
        .setProtectedHeader({ alg: "RS256", kid: "1" })
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(privateKey)

    return json({
        access_token: jwt,
        id_token: jwt,
        token_type: "Bearer",
        expires_in: 3600
    });
}

export function json(data: any) {
    return new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } })
}
