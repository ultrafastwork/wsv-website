// In its own module so App.tsx (render) and server-functions-setup.ts share
// one instance.
import { createRouter, intentPreload } from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { pageRoutes } from "virtual:file-routes";

export const Router = createRouter({
	routes: fileRoutes(pageRoutes),
	// Warm a route's code and data when a link is hovered, focused or touched.
	preloadLinks: intentPreload(),
});

export const { paths } = Router;
