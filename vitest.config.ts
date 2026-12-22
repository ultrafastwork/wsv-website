import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so tests do not load start mode, env
// validation, or file routing. Tests cover plain functions only.
export default defineConfig({
	resolve: {
		alias: {
			"~": fileURLToPath(new URL("./src", import.meta.url)),
			// The build-time marker has no meaning in a test.
			"server-only": fileURLToPath(
				new URL("./tests/helpers/server-only-stub.ts", import.meta.url),
			),
		},
	},
	test: {
		environment: "node",
		include: ["src/**/*.test.ts"],
	},
});
