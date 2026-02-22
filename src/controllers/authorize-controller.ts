import { authorizePage } from "../pages/authorize-page";

export class AuthorizeController {

    readonly request: Request;
    readonly env: Env;

    redirectUrl!: string
    error!: string;
    state!: string;
    username!: string;

    constructor(request: Request, env: Env) {
        this.request = request;
        this.env = env;
    }

    async handleRequest(): Promise<Response> {
        switch (this.request.method) {
            case "GET":
                return this.handleGetRequest();
            case "POST":
                return this.handlePostRequest();
            default:
                return new Response("Not Found.", { status: 404 });
        }
    }

    handleGetRequest(): Response {
        return new Response(authorizePage(), {
            headers: { "content-type": "text/html;charset=UTF-8" },
        });
    }

    async handlePostRequest(): Promise<Response> {

        await this.validateRequest();

        if (this.error) {
            return new Response(authorizePage(this.error), {
                headers: { "content-type": "text/html;charset=UTF-8" },
            });
        }

        let redirectUrl = new URL(this.redirectUrl);

        let code = crypto.randomUUID();

        let durableObjectId = this.env.USER_MANAGER.idFromName(code);

        let stub = this.env.USER_MANAGER.get(durableObjectId);

        await stub.createUser(this.username, code);

        redirectUrl.searchParams.append("code", code);
        redirectUrl.searchParams.append("state", this.state);

        return Response.redirect(redirectUrl.toString(), 302);
    }

    async validateRequest(): Promise<void> {
        let form = await this.request.formData();

        if (form.get("secret") !== await this.env.MY_SECRET.get()) {
            this.error = "The secret is not correct.";
            return;
        }

        let username = form.get("username");

        if (!username) {
            this.error = "Username is required.";
            return;
        }

        this.username = username!.toString();

        let currentUrl = new URL(this.request.url);

        let clientId = currentUrl.searchParams.get("client_id");

        if (!clientId || clientId !== await this.env.APP_ID.get()) {
            this.error = "Client not authorized.";
            return;
        }

        let state = currentUrl.searchParams.get("state");

        if (!state) {
            this.error = "Missing State parameter.";
            return;
        }

        this.state = state;

        let redirect = currentUrl.searchParams.get("redirect_uri");

        if (!redirect) {
            this.error = "Missing Redirect URI parameter.";
            return;
        }

        this.redirectUrl = redirect;
    }
}