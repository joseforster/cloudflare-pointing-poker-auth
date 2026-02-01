import { SignJWT, importPKCS8 } from "jose";
import { createJsonResponse } from "../helpers/json-helper";

export class TokenController {

    readonly request: Request;
    readonly env: Env;

    errorPage!: Response;

    constructor(request: Request, env: Env) {
        this.request = request;
        this.env = env;
    }

    async createToken(): Promise<Response> {

        await this.validateRequest();

        if (this.errorPage) {
            return this.errorPage;
        }

        let privateKey = await importPKCS8(await this.env.PRIVATE_KEY.get(), "ES256");

        let jwt = await new SignJWT({
            sub: "auth.joseforster",
            email: "auth@joseforster.com",
            iss: new URL(this.request.url).origin,
            aud: await this.env.APP_ID.get(),
        })
            .setProtectedHeader({ alg: "ES256", kid: "1" })
            .setIssuedAt()
            .setExpirationTime("1h")
            .sign(privateKey);

        return createJsonResponse({
            access_token: jwt,
            id_token: jwt,
            token_type: "Bearer",
            expires_in: 3600
        });
    }

    async validateRequest(): Promise<void> {
        let form = await this.request.formData();

        let code = form.get("code");

        if (!code) {
            let errorId = crypto.randomUUID();

            console.log(`{ERROR: CODE_MISSING, ERROR_ID: ${errorId}}`);

            this.errorPage = new Response("Code is missing.", { status: 400, headers: { "X-Error-Id": errorId } });
            return;
        }

        let tokenCodeManager = this.env.TOKEN_CODE_MANAGER.getByName("A");

        let isCodeValid = await tokenCodeManager.isCodeValid(code!.toString());

        if (!isCodeValid) {
            let errorId = crypto.randomUUID();

            console.log(`{ERROR: CODE_INVALID, ERROR_ID: ${errorId}}`);

            this.errorPage = new Response("Invalid code.", { status: 422, headers: { "X-Error-Id": errorId } });
            return;
        }
    }
}