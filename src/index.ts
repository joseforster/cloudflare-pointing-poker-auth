import { AuthorizeController } from "./controllers/authorize-controller";
import { certificateController } from "./controllers/certificate-controller";
import { TokenController } from "./controllers/token-controller";
import { User } from "./models/User";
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
				let authorizeController = new AuthorizeController(request, env);

				return await authorizeController.handleRequest();
			case "/token":
				let tokenController = new TokenController(request, env);

				return tokenController.createToken();
			case "/certificate":
				return await certificateController(env);
			default:
				return notFoundPage();
		}
	},
} satisfies ExportedHandler<Env>;



export class UserManager extends DurableObject<Env> {

	MILISECONDS_TO_EXPIRE = 300000;

	constructor(ctx: DurableObjectState, env: Env) {
		// Required, as we are extending the base class.
		super(ctx, env)
	}

	createUser(username: string, code: string): void {

		let now = Date.now();

		let expiresAt = now + this.MILISECONDS_TO_EXPIRE;

		this.ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS User (id INTEGER PRIMARY KEY, code TEXT, username TEXT, created_at TEXT, expires_at INTEGER);");

		this.ctx.storage.sql.exec("INSERT INTO User(code, username, created_at, expires_at) VALUES (?, ?, ?, ?);", code, username, new Date(now).toString(), expiresAt);
	}

	isUserValid(code: string): boolean {

		let cursor = this.ctx.storage.sql.exec("SELECT username, expires_at FROM User WHERE code = ?;", code);

		let row = cursor.toArray()[0];

		if (!row) {

			console.log(`{ERROR: CODE_DOES_NOT_EXISTS, CODE: ${code}}`);

			return false;
		}

		if (Date.now() > Number(row.expiresAt)) {
			console.log(`{ERROR: CODE_EXPIRED, USERNAME: ${row.username!.toString()}}`);

			return false;
		}

		return true;
	}

	getUserByCode(code: string) {
		let cursor = this.ctx.storage.sql.exec("SELECT id, username FROM User WHERE code = ?;", code);

		let row = cursor.toArray()[0];

		if (!row) {
			console.log(`{ERROR: NO_USERNAME_FOR_CODE, CODE: ${code!.toString()}}`);
			return null;
		}

		return { id: row.id!.toString(), username: row.username!.toString() };
	}

	deleteUserById(id: string): void {
		this.ctx.storage.sql.exec("DELETE FROM User WHERE id = ?;", id);
	}
}