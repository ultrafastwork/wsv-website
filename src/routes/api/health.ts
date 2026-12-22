import type { APIHandler } from "filesystem-routing/api";

/** For the deploy's health check. */
export const GET: APIHandler = () =>
	Response.json(
		{ data: { status: "ok" } },
		{ headers: { "Cache-Control": "no-store" } },
	);
