import { exportJWK } from "jose"
import { json } from "./token-controller"
import { getKey } from "../models/keys-manager";

export async function certificateController(env: Env): Promise<Response> {
    let publicKey = await getKey(await env.PUBLIC_KEY.get());
    const jwk = await exportJWK(publicKey)
    return json({ keys: [{ ...jwk, alg: "RS256", use: "sig", kid: "1" }] })
}