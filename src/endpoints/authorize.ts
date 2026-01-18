import { loginPage } from "../pages/login";
import { unauthorizePage } from "../pages/unauthorize";

var REDIRECT_CLOUDFLARE_URL = "https://joseforster.cloudflareaccess.com/cdn-cgi/access/callback";
export const CODE = "AL1C14BARR0SF0R5T3R";

export async function authorizeEndpoint(request: Request, env: Env): Promise<Response> {

    if (request.method == "GET") {
        return new Response(loginPage(), {
            headers: { "content-type": "text/html;charset=UTF-8" },
        });
    }

    if (request.method == "POST") {

        var form = await request.formData();

        if (await env.SECRET.get() !== form.get("secret")) {
            return new Response(unauthorizePage(), {
                headers: { "content-type": "text/html;charset=UTF-8" },
                status: 401
            });
        }

        let currentUrl = new URL(request.url);

        let state = currentUrl.searchParams.get("state");

        if (!state) {
            return new Response("Bad request", { status: 400 })
        }

        let redirectUrl = new URL(REDIRECT_CLOUDFLARE_URL);
        redirectUrl.searchParams.append("code", CODE);
        redirectUrl.searchParams.append("state", state);

        return Response.redirect(redirectUrl.toString(), 302);
    }

    return new Response("Not found", { status: 404 });
}