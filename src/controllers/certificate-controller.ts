import { exportJWK, importSPKI } from "jose"
import { createJsonResponse } from "../helpers/json-helper";

export async function certificateController(env: Env): Promise<Response> {
    let publicKey = await importSPKI(await env.PUBLIC_KEY.get(), "ES256");
    let jwk = await exportJWK(publicKey)
    let jsonRetorno = createJsonResponse({ keys: [{ ...jwk, alg: "ES256", use: "sig", kid: "1" }] })

    return jsonRetorno;
}