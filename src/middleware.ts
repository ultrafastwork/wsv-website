// Server middleware chain (`start.middleware` in vite.config.ts), in front of
// pages, server functions and API routes. Files in dist/client are served
// before it.
import type { StartMiddleware } from "@solidjs/vite-plugin";
import { createAPIHandler } from "filesystem-routing/api";
import routes from "virtual:file-routes";
import { applySecurityHeaders, createNonce } from "./server/security-headers";
import { redirectPath } from "./shared/seo";

const securityHeaders: StartMiddleware = async (event, next) => {
	const nonce = createNonce();
	// Read by the render, so it must be set before next(). Styles are not
	// nonced; see contentSecurityPolicy().
	event.nonce = { script: nonce, style: false };
	const response = await next();
	applySecurityHeaders(response.headers, { nonce, dev: import.meta.env.DEV });
	return response;
};

const oneUrlPerPage: StartMiddleware = (event, next) => {
	const { method, url } = event.request;
	if (method !== "GET" && method !== "HEAD") return next();
	const { pathname, search } = new URL(url);
	const target = redirectPath(pathname);
	if (!target) return next();
	return new Response(null, {
		status: 301,
		headers: { Location: `${target}${search}` },
	});
};

export default [
	securityHeaders,
	oneUrlPerPage,
	createAPIHandler(routes),
] satisfies StartMiddleware[];
