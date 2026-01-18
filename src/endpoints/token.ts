import { CODE } from "./authorize";
import { SignJWT, generateKeyPair } from "jose"

export async function tokenEndpoint(request: Request): Promise<Response> {
    let url = new URL(request.url);

    let code = url.searchParams.get("code");

    if (!code) {
        json("No code found.");
    }

    if (code !== CODE) {
        json("Invalid code.");
    }

    const { privateKey } = await getKeyPair()

    const jwt = await new SignJWT({
        sub: "cloudflare-pointing-poker",
        email: "auth@teste.com",
        iss: new URL(request.url).origin,
        aud: "cloudflare-access",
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
