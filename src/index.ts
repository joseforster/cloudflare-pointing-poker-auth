import { authorizeController } from "./controllers/authorize-controller";
import { certificateController } from "./controllers/certificate-controller";
import { tokenController } from "./controllers/token-controller";
import { notFoundPage } from "./pages/not-found-page";
import { DurableObject } from "cloudflare:workers";

export default {
	/**
	 * This is the standard fetch handler for a Cloudflare Worker
	 *
	 * @param request - The request submitted to the Worker from the client
	 * @param env - The interface to reference bindings declared in wrangler.jsonc
	 * @param ctx - The execution context of the Worker
	 * @returns The response to be sent back to the client
	 */

	async fetch(request, env, ctx): Promise<Response> {

		let url = new URL(request.url);

		switch (url.pathname) {
			case "/authorize":
				return authorizeController(request, env);
			case "/certificate":
				return certificateController(env);
			case "/token":
				return tokenController(request, env);
			default:
				return new Response(notFoundPage(), {
					headers: { "content-type": "text/html;charset=UTF-8" },
					status: 404
				});
		}
	},
} satisfies ExportedHandler<Env>;


export class TokenCodeManager extends DurableObject<Env> {
	constructor(ctx: DurableObjectState, env: Env) {
		// Required, as we are extending the base class.
		super(ctx, env)
	}

	async createCode(state: string): Promise<string> {

		let code = crypto.randomUUID();

		await this.ctx.storage.put(state, code);

		return code;
	}

	async doesCodeMatch(state: string, code: string): Promise<boolean> {

		let actualCode = await this.ctx.storage.get(state);

		return actualCode === code;
	}
}