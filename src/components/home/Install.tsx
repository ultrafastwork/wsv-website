import InstallCommand from "~/components/ui/InstallCommand";
import RibbonArt from "~/components/ui/RibbonArt";
import { formatMegabytes, type Release } from "~/shared/release";

export default function Install(props: { release: Release }) {
	return (
		<section
			id="install"
			class="relative overflow-hidden bg-art py-20 lg:pt-37.5 lg:pb-42.5"
		>
			<RibbonArt />
			<div class="relative column">
				<div class="max-w-180 rounded-2xl bg-page px-5.5 py-7.5 shadow-window lg:p-13">
					<h2 class="text-title">Set it up now</h2>
					<p class="mt-4 mb-7 text-lg text-ink/80">
						Run one line, open a new terminal, then install the stack with{" "}
						<code class="text-base whitespace-nowrap text-ink">
							wsv stack install
						</code>
						.
					</p>
					<InstallCommand />
					<a
						href={props.release.download.url}
						class="mt-4 inline-flex min-h-11 items-center text-[0.9375rem] underline underline-offset-4 hover:text-accent"
					>
						Or download v{props.release.version} for Windows (
						{formatMegabytes(props.release.download.size)})
					</a>
				</div>
			</div>
		</section>
	);
}
