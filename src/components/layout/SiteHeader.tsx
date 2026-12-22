import Logo from "~/components/ui/Logo";
import { DOCS_URL, REPO_URL, SITE_NAME } from "~/content/site";

const LINK = "inline-flex min-h-11 items-center hover:text-accent";

export default function SiteHeader() {
	return (
		<header class="column flex items-center gap-x-7 py-4 text-[0.9375rem]">
			<a href="/" class={[LINK, "gap-3 text-xl font-semibold"]}>
				<Logo width={42} />
				{SITE_NAME}
			</a>
			<nav aria-label="Main" class="ml-4 hidden gap-7 md:flex">
				<a href="/#path" class={LINK}>
					How it works
				</a>
				<a href="/#sites" class={LINK}>
					Sites
				</a>
				<a href="/#features" class={LINK}>
					Features
				</a>
				<a href={DOCS_URL} class={LINK}>
					Docs
				</a>
			</nav>
			<a href={REPO_URL} class={[LINK, "ml-auto"]}>
				GitHub
			</a>
			<a
				href="/#install"
				class="hidden min-h-11 items-center rounded-md border border-line-strong bg-panel px-5 font-semibold hover:border-accent sm:inline-flex"
			>
				Install
			</a>
		</header>
	);
}
