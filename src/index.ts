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
				return await authorizeController(request, env);
			case "/token":
				return await tokenController(request, env);
			case "/certificate":
				return await certificateController(env);
			default:
				return new Response(notFoundPage(), {
					headers: { "content-type": "text/html;charset=UTF-8" },
					status: 404
				});
		}
	},
} satisfies ExportedHandler<Env>;

const MILISECONDS_TO_EXPIRE = 300000;

export class TokenCodeManager extends DurableObject<Env> {
	constructor(ctx: DurableObjectState, env: Env) {
		// Required, as we are extending the base class.
		super(ctx, env)
	}

	createCode(): string {

		let code = crypto.randomUUID();

		let expiresAt = Date.now() + MILISECONDS_TO_EXPIRE;

		this.ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS TokenCode (id INTEGER PRIMARY KEY, code TEXT, expires_at INTEGER);");

		this.ctx.storage.sql.exec("INSERT INTO TokenCode(code, expires_at) VALUES (?, ?);", code, expiresAt);

		return code;
	}

	isCodeValid(code: string): boolean {

		let cursor = this.ctx.storage.sql.exec("select expires_at from TokenCode where code = ?;", code);

		let row = cursor.toArray()[0];

		if (!row) {

			console.log(`{ERROR: CODE_DOES_NOT_EXISTS, CODE: ${code}}`);

			return false;
		}

		if (Date.now() > Number(row.expiresAt)) {
			console.log(`{ERROR: CODE_EXPIRED, CODE: ${code}}`);
		}

		this.ctx.storage.sql.exec("DELETE FROM TokenCode WHERE code = ?;", code);

		return true;
	}
}