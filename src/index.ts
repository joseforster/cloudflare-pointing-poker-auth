import { AuthorizeController } from "./controllers/authorize-controller";
import { certificateController } from "./controllers/certificate-controller";
import { TokenController } from "./controllers/token-controller";
import { UserModel } from "./models/user-model";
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
				return new Response("Not Found.", { status: 404 });
		}
	},
} satisfies ExportedHandler<Env>;



export class UserManager extends DurableObject<Env> {

	FIVE_MINUTES_IN_MILISECONDS: number = 300000;

	constructor(ctx: DurableObjectState, env: Env) {
		// Required, as we are extending the base class.
		super(ctx, env);
	}

	alarm(alarmInfo?: AlarmInvocationInfo): void | Promise<void> {
		console.log("Alarm activated.");

		this.ctx.storage.list().then((map) => {
			console.log("All records will be deleted.");

			map.forEach((key, value) => {
				console.log(`key ${key} value ${value}`);
			});

			this.ctx.storage.deleteAll();

			console.log("All records deleted.");

		}).catch((ex) => {
			console.log("Error deleting all records.");
		});
	}

	async createUser(username: string, code: string): Promise<void> {

		let userModel = new UserModel(crypto.randomUUID(), username);

		await this.ctx.storage.put(code, userModel.toJSON());

		console.log(`User ${username} created for code ${code}.`);

		let fiveMinutesFromNow = Date.now() + this.FIVE_MINUTES_IN_MILISECONDS;

		this.ctx.storage.setAlarm(fiveMinutesFromNow);

		console.log(`Alarm created for ${new Date(fiveMinutesFromNow).toString()} for user ${username}.`);
	}

	async getUserByCode(code: string): Promise<{ id: string, username: string } | undefined> {
		return await this.ctx.storage.get(code);
	}

	deleteUser(code: string): void {
		this.ctx.storage.delete(code);
		console.log(`User for code ${code} deleted.`);
		this.ctx.storage.deleteAlarm();
		console.log("Alarm deleted.");
	}
}