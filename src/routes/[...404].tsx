import type { RouteDefinition } from "@solidjs/router";
import { httpStatus } from "@solidjs/web";
import PageMeta from "~/components/seo/PageMeta";

export const route = {
	// In preload, so the status is set before the response head goes out.
	preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NotFound() {
	return (
		<main class="grid min-h-svh place-content-center gap-4 px-6 text-center">
			<PageMeta title="Page not found" robots="noindex" />
			<h1 class="text-title">Page not found</h1>
			<p>
				<a href="/" class="text-accent underline underline-offset-4">
					Go to the home page
				</a>
			</p>
		</main>
	);
}
