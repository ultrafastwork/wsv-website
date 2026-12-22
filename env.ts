import * as v from "valibot";

// Typed env schema, read by @solidjs/vite-plugin from the project root.
// `client` values are public and baked in at build time (VITE_ prefix).
// This site has no secrets; add `server` values here if it ever needs one.
export default {
	client: {
		/** Public origin without a trailing slash. Empty: no canonical URLs. */
		VITE_SITE_URL: v.optional(
			v.union([
				v.literal(""),
				v.pipe(
					v.string(),
					v.trim(),
					v.url(),
					v.transform((url) => new URL(url).origin),
				),
			]),
			"",
		),
	},
};
