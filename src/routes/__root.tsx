import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { lazy, Suspense, useEffect, useState } from "react";
import appCss from "~/lib/styles/app.css?url";
import { getUserAuthMiddleware } from "~/middleware";

const TanStackRouterDevtools = lazy(() =>
	// Lazy load in development
	import("@tanstack/react-router-devtools").then((res) => ({
		default: res.TanStackRouterDevtools,
	})),
);

const TanStackQueryDevtools = lazy(() =>
	// Lazy load in development
	import("@tanstack/react-query-devtools").then((res) => ({
		default: res.ReactQueryDevtools,
	})),
);

const getUser = createServerFn({ method: "GET" })
	.middleware([getUserAuthMiddleware])
	.handler(async ({ context }) => {
		console.log("here");
		if (context.auth) {
			return context.auth;
		} else return null;
	});

export const Route = createRootRouteWithContext<{
	queryClient: QueryClient;
	auth: Awaited<ReturnType<typeof getUser>>;
}>()({
	beforeLoad: async ({ context }) => {
		const auth = await context.queryClient.fetchQuery({
			queryKey: ["auth"],
			queryFn: ({ signal }) => getUser({ signal }),
		});

		return {
			auth,
		};
	},
	loader: async ({ context }) => {
		return {
			auth: context.auth,
		};
	},

	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "tanstack start socket io",
			},
			{
				name: "description",
				content: "test",
			},
		],
		links: [{ rel: "stylesheet", href: appCss }],
	}),
	component: RootComponent,
});

function RootComponent() {
	return (
		<RootDocument>
			<Outlet />
		</RootDocument>
	);
}
declare global {
	interface Window {
		toggleDevtools: () => void;
	}
}

function RootDocument({ children }: { readonly children: React.ReactNode }) {
	const [showDevTools, setShowDevtools] = useState(false);

	useEffect(() => {
		if (process.env.NODE_ENV !== "production") {
			// Delay to next tick to avoid hydration issues
			setShowDevtools(true);
		}
		window.toggleDevtools = () => setShowDevtools((old) => !old);
	}, []);

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
			</head>
			<body>
				<div className="flex flex-1 flex-col pt-0">{children}</div>
				{showDevTools ? (
					<Suspense fallback={null}>
						<TanStackQueryDevtools buttonPosition="bottom-right" />
						<TanStackRouterDevtools position="bottom-right" />
					</Suspense>
				) : null}

				<Scripts />
			</body>
		</html>
	);
}
