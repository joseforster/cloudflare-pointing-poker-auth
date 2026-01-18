import { exportJWK } from "jose"
import { getKeyPair, json } from "./token"

export async function certificateEndpoint(): Promise<Response> {
    const { publicKey } = await getKeyPair()
    const jwk = await exportJWK(publicKey)
    return json({ keys: [{ ...jwk, alg: "RS256", use: "sig", kid: "1" }] })
}