import { SignJWT, importPKCS8 } from "jose"

export async function tokenController(request: Request, env: Env): Promise<Response> {

    let form = await request.formData();

    let code = form.get("code");

    if (!code) {
        let errorId = crypto.randomUUID();

        console.log(`{ERROR: CODE_MISSING, ERROR_ID: ${errorId}}`);

        return new Response(null, { status: 400, headers: { "X-Error-Id": errorId } });
    }

    let tokenCodeManager = env.TOKEN_CODE_MANAGER.getByName("A");

    let isCodeValid = await tokenCodeManager.isCodeValid(code.toString());

    if (!isCodeValid) {
        let errorId = crypto.randomUUID();

        console.log(`{ERROR: CODE_INVALID, ERROR_ID: ${errorId}}`);

        return new Response(null, { status: 422, headers: { "X-Error-Id": errorId } });
    }

    let privateKey = await importPKCS8(await env.PRIVATE_KEY.get(), "ES256");

    let jwt = await new SignJWT({
        sub: "auth.joseforster",
        email: "auth@joseforster.com",
        iss: new URL(request.url).origin,
        aud: await env.APP_ID.get(),
    })
        .setProtectedHeader({ alg: "ES256", kid: "1" })
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(privateKey);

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
