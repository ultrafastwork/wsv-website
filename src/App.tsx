import { httpStatus } from "@solidjs/web";
import { Errored, Loading } from "solid-js";
import PageMeta from "~/components/seo/PageMeta";
import { Router } from "~/router";
import "./app.css";

function ErrorPage(props: { reset: () => void }) {
	// An error page must not answer 200 or be indexed.
	httpStatus(500);
	return (
		<main class="grid min-h-svh place-content-center gap-4 px-6 text-center">
			<PageMeta title="Something went wrong" robots="noindex" />
			<h1 class="text-title">Something went wrong</h1>
			<p class="text-muted">This page could not be shown.</p>
			<button
				type="button"
				class="min-h-11 rounded-md bg-brand px-5 font-medium text-on-brand"
				onClick={() => props.reset()}
			>
				Try again
			</button>
		</main>
	);
}

export default function App() {
	return (
		<Router>
			{(props) => (
				<Errored
					fallback={(error, reset) => {
						console.error(error());
						return <ErrorPage reset={reset} />;
					}}
				>
					<Loading>{props.children}</Loading>
				</Errored>
			)}
		</Router>
	);
}
