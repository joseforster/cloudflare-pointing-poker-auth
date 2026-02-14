import { getErrorPage } from "../pages/error-page";
import { authorizePage } from "../pages/authorize-page";
import { notFoundPage } from "../pages/not-found-page";

export class AuthorizeController {

    readonly request: Request;
    readonly env: Env;

    redirectUrl!: string
    errorPage!: Response;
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
                return notFoundPage();
        }
    }

    handleGetRequest(): Response {
        return new Response(authorizePage(), {
            headers: { "content-type": "text/html;charset=UTF-8" },
        });
    }

    async handlePostRequest(): Promise<Response> {

        await this.validateRequest();

        if (this.errorPage) {
            return this.errorPage!;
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
            this.errorPage = getErrorPage("Unauthorized", "The secret is not correct.", 401);
            return;
        }

        let username = form.get("username");

        if (!username) {
            this.errorPage = getErrorPage("No Username found", "Username is required.", 400);
            return;
        }

        this.username = username!.toString();

        let currentUrl = new URL(this.request.url);

        let clientId = currentUrl.searchParams.get("client_id");

        if (!clientId || clientId !== await this.env.APP_ID.get()) {
            this.errorPage = getErrorPage("Unauthorized", "Client not authorized.", 401);
            return;
        }

        let state = currentUrl.searchParams.get("state");

        if (!state) {
            this.errorPage = getErrorPage("No State found", "Missing State parameter.", 400);
            return;
        }

        this.state = state;

        let redirect = currentUrl.searchParams.get("redirect_uri");

        if (!redirect) {
            this.errorPage = getErrorPage("No Redirect found", "Missing Redirect URI parameter.", 400);
            return;
        }

        this.redirectUrl = redirect;
    }
}