import { SignJWT, importPKCS8 } from "jose";
import { createJsonResponse } from "../helpers/json-helper";

export class TokenController {

    readonly request: Request;
    readonly env: Env;

    errorResponse!: Response;

    constructor(request: Request, env: Env) {
        this.request = request;
        this.env = env;
    }

    async createToken(): Promise<Response> {

        let form = await this.request.formData();

        this.logParametersFromRequest(form);

        let code = form.get("code");

        await this.validateRequest(code);

        if (this.errorResponse) {
            return this.errorResponse;
        }

        let durableObjectId = this.env.USER_MANAGER.idFromName(code!.toString());

        let stub = this.env.USER_MANAGER.get(durableObjectId);

        let user = await stub.getUserByCode(code!.toString());

        if (!user) {
            console.log(`{ERROR: NO_USER_FOR_CODE, CODE: ${code!.toString()}}`);
            return createJsonResponse({ error: `Error while trying to get user from code ${code!.toString()}.` })
        }

        await stub.deleteUser(code!.toString());

        let privateKey = await importPKCS8(await this.env.PRIVATE_KEY.get(), "ES256");

        let jwt = await new SignJWT({
            sub: user.id,
            name: user.username,
            email: user.username + "@my-auth.com",
            iss: new URL(this.request.url).origin,
            aud: await this.env.APP_ID.get(),
        })
            .setProtectedHeader({ alg: "ES256", kid: "1" })
            .setIssuedAt()
            .setExpirationTime("12h")
            .sign(privateKey);

        console.log(`Token generated successfully for user ${user.username}.`);

        return createJsonResponse({
            access_token: crypto.randomUUID(),
            id_token: jwt,
            token_type: "Bearer",
            expires_in: 43200
        });
    }

    private logParametersFromRequest(form: FormData) {
        console.log("Parameters received from callback:");
        form.forEach((value, key) => console.log(`${key} : ${value!.toString()}`));
    }

    private async validateRequest(code: FormDataEntryValue | null): Promise<void> {

        if (!code) {
            console.log(`{ERROR: CODE_MISSING}`);
            this.errorResponse = createJsonResponse({ error: "Code is missing." })
        };
        return;
    }
}