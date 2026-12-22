import { For } from "solid-js";
import Logo from "~/components/ui/Logo";
import {
	DOCS_URL,
	ISSUES_URL,
	LICENSE_URL,
	RELEASES_URL,
	REPO_URL,
	SITE_NAME,
} from "~/content/site";

const GROUPS = [
	{
		title: "Product",
		links: [
			["How it works", "/#path"],
			["Sites", "/#sites"],
			["Features", "/#features"],
		],
	},
	{
		title: "Use it",
		links: [
			["Docs", DOCS_URL],
			["Releases", RELEASES_URL],
		],
	},
	{
		title: "Project",
		links: [
			["Source code", REPO_URL],
			["Report a problem", ISSUES_URL],
			["License", LICENSE_URL],
		],
	},
] as const;

export default function SiteFooter() {
	return (
		<footer class="column grid gap-9 pt-15 pb-16 text-[0.9375rem] sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
			<div>
				<Logo width={58} alt={SITE_NAME} />
				<p class="mt-4 max-w-90 text-muted">
					Fair source under FSL-1.1-ALv2. Free to use, at work too. Each release
					becomes Apache 2.0 after two years.
				</p>
			</div>
			<For each={GROUPS}>
				{(group) => (
					<div>
						<h2 class="font-sans font-semibold">{group.title}</h2>
						<ul class="mt-1">
							<For each={group.links}>
								{([label, href]) => (
									<li>
										<a
											href={href}
											class="flex min-h-11 items-center text-ink/80 hover:text-accent"
										>
											{label}
										</a>
									</li>
								)}
							</For>
						</ul>
					</div>
				)}
			</For>
		</footer>
	);
}
