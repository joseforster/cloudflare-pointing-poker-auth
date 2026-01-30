import { exportJWK, importSPKI } from "jose"
import { json } from "./token-controller"

export async function certificateController(env: Env): Promise<Response> {
    let publicKey = await importSPKI(await env.PUBLIC_KEY.get(), "ES256");
    let jwk = await exportJWK(publicKey)
    let jsonRetorno = json({ keys: [{ ...jwk, alg: "ES256", use: "sig", kid: "1" }] })

    return jsonRetorno;
}