import { SignJWT, importPKCS8 } from "jose";
import { createJsonResponse } from "../helpers/json-helper";
import { UserManager } from "..";

export class TokenController {

    readonly request: Request;
    readonly env: Env;
    readonly userManager: DurableObjectStub<UserManager>;

    errorPage!: Response;

    constructor(request: Request, env: Env) {
        this.request = request;
        this.env = env;
        this.userManager = env.USER_MANAGER.getByName("A");
    }

    async createToken(): Promise<Response> {

        let form = await this.request.formData();

        let code = form.get("code");

        console.log("Parameters received from callback:");
        console.log(form.forEach((value, key) => console.log(`${key} : ${value!.toString()}`)))

        await this.validateRequest(code);

        if (this.errorPage) {
            return this.errorPage;
        }

        let privateKey = await importPKCS8(await this.env.PRIVATE_KEY.get(), "ES256");

        let user = await this.userManager.getUserByCode(code!.toString());

        if (!user) {
            console.log(`{ERROR: NO_USER_FOR_CODE, CODE: ${code!.toString()}}`);
            return new Response(`Error while trying to get user from code ${code!.toString()}.`, { status: 422 });
        }

        await this.userManager.deleteUserById(user.id);

        let jwt = await new SignJWT({
            sub: user.id,
            name: user.username,
            email: user.username + "@auth.com",
            iss: new URL(this.request.url).origin,
            aud: await this.env.APP_ID.get(),
        })
            .setProtectedHeader({ alg: "ES256", kid: "1" })
            .setIssuedAt()
            .setExpirationTime("8h")
            .sign(privateKey);

        return createJsonResponse({
            access_token: jwt,
            id_token: jwt,
            token_type: "Bearer",
            expires_in: 28800
        });
    }

    async validateRequest(code: FormDataEntryValue | null): Promise<void> {

        if (!code) {
            let errorId = crypto.randomUUID();

            console.log(`{ERROR: CODE_MISSING, ERROR_ID: ${errorId}}`);

            this.errorPage = new Response("Code is missing.", { status: 400, headers: { "X-Error-Id": errorId } });
            return;
        }

        let isCodeValid = await this.userManager.isUserValid(code!.toString());

        if (!isCodeValid) {
            let errorId = crypto.randomUUID();

            console.log(`{ERROR: CODE_INVALID, ERROR_ID: ${errorId}}`);

            this.errorPage = new Response("Invalid code.", { status: 422, headers: { "X-Error-Id": errorId } });
            return;
        }
    }
}