import { fileURLToPath } from "node:url";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { fileRoutes } from "filesystem-routing/vite";
import { defineConfig } from "vite";

// This site's port everywhere: dev, preview, and production
// (ecosystem.config.cjs). strictPort: stop rather than drift to another port.
const PORT = 7813;

// Solid 2 start mode (not SolidStart): no index.html and no entry files. The
// plugin generates the entries around src/App.tsx, wrapped in
// src/Document.tsx. `vite build` emits dist/client and dist/server;
// server.js starts dist/server/node.js.
export default defineConfig({
	resolve: {
		// Start mode does not add the `~` alias; keep it in sync with tsconfig.json.
		alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
	},
	plugins: [
		solid({
			ssr: true,
			start: {
				middleware: "./src/middleware.ts",
				nodeServer: true,
				// Each page is sent as one finished document, not streamed: full
				// HTML for crawlers and visitors without JavaScript, and the status
				// code is settled before the response head goes out.
				renderMode: "async",
			},
			// Dev-only diagnostics endpoint and source locations.
			diagnostics: true,
			serverFunctions: { serverSetup: "./src/server-functions-setup.ts" },
			// Also compile the `?pick=` route modules emitted by fileRoutes.
			extensions: [".jsx", ".tsx"],
		}),
		// `httpMethods` enables GET/POST exports in route files (sitemap, robots,
		// health). `types` writes file-routes.d.ts.
		fileRoutes({ httpMethods: true, types: true }),
		tailwindcss(),
	],
	server: { port: PORT, strictPort: true },
	preview: { port: PORT, strictPort: true },
	build: { target: "esnext" },
});
