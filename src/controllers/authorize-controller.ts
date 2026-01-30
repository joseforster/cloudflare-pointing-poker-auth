import { errorPage } from "../pages/error-page";
import { authorizePage } from "../pages/authorize-page";
import { notFoundPage } from "../pages/not-found-page";

export async function authorizeController(request: Request, env: Env): Promise<Response> {

    if (request.method == "GET") {
        return new Response(authorizePage(), {
            headers: { "content-type": "text/html;charset=UTF-8" },
        });
    }

    if (request.method == "POST") {

        let form = await request.formData();

        let secret = await env.MY_SECRET.get();

        if (form.get("secret") !== secret) {
            return new Response(errorPage("Unauthorized", "The secret is not correct."), {
                headers: { "content-type": "text/html;charset=UTF-8" },
                status: 401
            });
        }

        let currentUrl = new URL(request.url);

        let clientId = currentUrl.searchParams.get("client_id");

        if (!clientId || clientId !== await env.APP_ID.get()) {
            return new Response(errorPage("Unauthorized", "Client not authorized."), {
                headers: { "content-type": "text/html;charset=UTF-8" },
                status: 401
            });
        }

        let state = currentUrl.searchParams.get("state");

        if (!state) {
            return new Response(errorPage("No State found", "Missing State parameter."), {
                headers: { "content-type": "text/html;charset=UTF-8" },
                status: 400
            });
        }

        let redirect = currentUrl.searchParams.get("redirect_uri");

        if (!redirect) {
            return new Response(errorPage("No Redirect found", "Missing Redirect URI parameter."), {
                headers: { "content-type": "text/html;charset=UTF-8" },
                status: 400
            });
        }

        let redirectUrl = new URL(redirect);

        let tokenCodeManager = env.TOKEN_CODE_MANAGER.getByName("A");

        let code = await tokenCodeManager.createCode();

        redirectUrl.searchParams.append("code", code);
        redirectUrl.searchParams.append("state", state);

        return Response.redirect(redirectUrl.toString(), 302);
    }

    return new Response(notFoundPage(), {
        headers: { "content-type": "text/html;charset=UTF-8" },
        status: 404
    });
}