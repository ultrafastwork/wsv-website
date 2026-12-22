import { For } from "solid-js";
import overview from "~/assets/app-overview.webp";
import InstallCommand from "~/components/ui/InstallCommand";
import RibbonArt from "~/components/ui/RibbonArt";
import { STACK_STATUS } from "~/content/home";

function StatusTerminal() {
	return (
		<div class="relative -mt-15 overflow-hidden rounded-[0.625rem] border border-screen-edge bg-screen text-screen-ink shadow-window lg:absolute lg:right-14 lg:bottom-0 lg:m-0 lg:w-[29.5rem]">
			<p class="flex h-9.5 items-center bg-screen-chrome px-4 text-[0.8125rem]">
				PowerShell 7
			</p>
			<pre
				tabindex="0"
				class="overflow-x-auto p-3.5 text-xs leading-[1.75] lg:px-5 lg:py-4.5 lg:text-sm"
			>
				<span class="text-screen-accent">PS&gt;</span>
				{" wsv stack status\n"}
				<For each={STACK_STATUS}>
					{(service) => (
						<>
							<span class="text-screen-ok">●</span>
							{` ${service.name.padEnd(9)}${service.version.padEnd(9)}running   ${service.ports}\n`}
						</>
					)}
				</For>
				<span class="text-screen-accent">PS&gt;</span>{" "}
				<span class="bg-screen-ink" aria-hidden="true">
					{" "}
				</span>
			</pre>
		</div>
	);
}

export default function Hero() {
	return (
		<>
			<section class="column grid gap-x-18 gap-y-7 pt-9 pb-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:pt-16 lg:pb-15">
				<h1 class="text-hero">Your whole web stack, native on Windows.</h1>
				<div class="grid gap-5">
					<p class="text-[1.1875rem] text-ink/80">
						wsv installs and runs Nginx, PHP and MySQL on Windows 11, and builds
						WordPress sites on top. No containers, no virtual machine.
					</p>
					<InstallCommand />
					<p class="text-[0.9375rem] text-muted">
						Paste into PowerShell 7. No admin rights needed.
					</p>
				</div>
			</section>
			<section
				aria-label="The wsv app and command line"
				class="relative pt-8 lg:pt-18"
			>
				<div class="absolute inset-x-0 top-0 bottom-28 overflow-hidden bg-art">
					<RibbonArt />
				</div>
				<div class="relative column">
					<div class="relative lg:pb-16">
						<div class="overflow-hidden rounded-[0.625rem] border border-screen-edge bg-screen shadow-window">
							{/* On a phone the sidebar is cropped away, so the rest is readable. */}
							<img
								src={overview}
								alt="The wsv app: Nginx, PHP, MySQL, Valkey and Mailpit running, with their versions, ports and uptime"
								width="1440"
								height="799"
								fetchpriority="high"
								class="-ml-43 h-auto w-[62.5rem] max-w-none lg:ml-0 lg:w-full"
							/>
						</div>
						<StatusTerminal />
					</div>
				</div>
			</section>
		</>
	);
}
