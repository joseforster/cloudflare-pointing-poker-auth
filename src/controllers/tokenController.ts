import { CODE } from "./indexController";
import { errorPage } from "../pages/errorPage";
import { SignJWT, generateKeyPair } from "jose"

export async function tokenController(request: Request): Promise<Response> {
    let url = new URL(request.url);

    let code = url.searchParams.get("code");

    if (!code) {
        return new Response(errorPage("No Code found", "Missing Code parameter."), {
            headers: { "content-type": "text/html;charset=UTF-8" },
            status: 400
        });
    }

    if (code !== CODE) {
        return new Response(errorPage("Invalid Code", "The code is valid."), {
            headers: { "content-type": "text/html;charset=UTF-8" },
            status: 401
        });
    }

    const { privateKey } = await getKeyPair()

    const jwt = await new SignJWT({
        sub: "auth.pointingpokerult",
        email: "auth@pointingpoker.com",
        iss: new URL(request.url).origin,
        aud: "pointingpokerult",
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

let keyPairPromise: Promise<CryptoKeyPair>

export async function getKeyPair() {
    if (!keyPairPromise) {
        keyPairPromise = generateKeyPair("RS256")
    }
    return keyPairPromise
}
