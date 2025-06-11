// app/global-middleware.ts
import { registerGlobalMiddleware } from "@tanstack/react-start";
import { getUserAuthMiddleware } from "./middleware";

// FIXME: broken at the moment
registerGlobalMiddleware({
	middleware: [getUserAuthMiddleware],
});
