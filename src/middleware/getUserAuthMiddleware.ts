import { createMiddleware } from "@tanstack/react-start";
import { getWebRequest } from "@tanstack/react-start/server";
import { auth } from "~/lib/server/auth";
import { db } from "~/lib/server/db";

const getUserAuthMiddleware = createMiddleware({ type: "function" }).server(
	async ({ next }) => {
		const { headers } = getWebRequest();
		const session = await auth.api.getSession({ headers });

		return next({
			context: {
				auth: session,
				db,
			},
			sendContext: {
				auth: session,
			},
		});
	},
);

export { getUserAuthMiddleware };
