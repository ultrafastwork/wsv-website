import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import SectionHead from "~/components/ui/SectionHead";

/** One feature, with a picture of it running off the card's corner. */
function Feature(props: {
	title: string;
	text: string;
	/** Columns of 12 on a wide screen. */
	class: string;
	children: JSX.Element;
}) {
	return (
		<article
			class={[
				"flex flex-col justify-between gap-7 overflow-hidden rounded-[0.875rem] bg-contrast-card",
				props.class,
			]}
		>
			<div class="max-w-130 px-5 pt-6 lg:px-7.5 lg:pt-7.5">
				<h3 class="text-[1.3125rem] leading-tight font-semibold tracking-tight">
					{props.title}
				</h3>
				<p class="mt-2 text-base text-contrast-muted">{props.text}</p>
			</div>
			<div class="ml-5 overflow-x-auto rounded-tl-xl bg-screen text-sm text-screen-ink lg:ml-7.5">
				{props.children}
			</div>
		</article>
	);
}

function Certificates() {
	return (
		<div class="flex flex-wrap items-center gap-y-3 p-5 sm:flex-nowrap lg:px-7.5 lg:py-8.5">
			<div class="grow rounded-lg border border-screen-ok/40 bg-added px-4.5 py-3.5">
				<p class="font-semibold">wsv local CA</p>
				<p class="mt-0.5 font-mono text-[0.8125rem] text-screen-muted">
					in Trusted Root, 10 years
				</p>
			</div>
			<svg
				aria-hidden="true"
				viewBox="0 0 54 104"
				fill="none"
				class="hidden w-13.5 shrink-0 stroke-ribbon-3 sm:block"
			>
				<path
					stroke-width="1.5"
					d="M0 52h20c14 0 8-44 34-44M20 52h34M20 52c14 0 8 44 34 44"
				/>
			</svg>
			<ul class="grid w-full grow gap-2 font-mono text-[0.8125rem] sm:w-auto">
				<For each={["shop.local", "blog.local", "shop.test"]}>
					{(host) => (
						<li class="flex h-9 items-center rounded-md border border-screen-line px-3">
							https://{host}
						</li>
					)}
				</For>
			</ul>
		</div>
	);
}

const PAUSES = [
	{ label: "now", height: "4%", color: "bg-ribbon-1" },
	{ label: "2 s", height: "12.5%", color: "bg-ribbon-2" },
	{ label: "4 s", height: "25%", color: "bg-ribbon-3" },
	{ label: "8 s", height: "50%", color: "bg-ribbon-4" },
	{ label: "16 s", height: "100%", color: "bg-ribbon-5" },
];

function RestartPauses() {
	return (
		<div
			role="img"
			aria-label="The pause before each restart: none, then 2, 4, 8 and 16 seconds"
			class="grid grid-cols-5 gap-2.5 p-5.5 text-center font-mono text-[0.8125rem]"
		>
			<For each={PAUSES}>
				{(pause) => (
					<div>
						<div class="flex h-26 items-end">
							<div
								class={["w-full rounded-t-xs", pause.color]}
								style={{ height: pause.height }}
							/>
						</div>
						{pause.label}
					</div>
				)}
			</For>
		</div>
	);
}

function RewrittenAddress() {
	return (
		<div class="grid gap-2.5 p-4.5 font-mono whitespace-nowrap lg:p-5.5">
			<p class="rounded-md bg-removed px-4 py-3 text-removed-ink *:rounded-xs *:bg-removed-mark *:px-1 *:py-0.5">
				s:<span>20</span>:"https://<span>old-shop.com</span>";
			</p>
			<p class="rounded-md bg-added px-4 py-3 text-added-ink *:rounded-xs *:bg-added-mark *:px-1 *:py-0.5">
				s:<span>16</span>:"http://<span>old.local</span>";
			</p>
		</div>
	);
}

export default function Features() {
	return (
		<section id="features" class="bg-contrast text-contrast-ink">
			<div class="column py-21 lg:py-34">
				<SectionHead
					title="The fiddly parts are done"
					text="Certificates, ports, config files and restarts, handled the same way from the app and the command line."
					leadClass="text-contrast-muted"
				/>
				<div class="grid gap-4 lg:grid-cols-12">
					<Feature
						title="HTTPS your browser trusts"
						text="wsv makes a certificate authority on your PC and signs one certificate per site. Nginx renews them for you."
						class="lg:col-span-7"
					>
						<Certificates />
					</Feature>
					<Feature
						title="Switch PHP, keep your php.ini"
						text="One config follows you between versions. Extensions a version lacks are switched off, then back on."
						class="lg:col-span-5"
					>
						<div class="p-4.5 font-mono text-[0.84375rem] leading-[1.95] lg:p-5.5">
							<p>
								<span class="text-screen-accent">PS&gt;</span> wsv stack use php
								8.4
							</p>
							<p class="mt-2.5 border-t border-screen-line pt-3">
								extension=mysqli
							</p>
							<p>extension=intl</p>
							<p class="text-screen-warn">; disabled by wsv: extension=imap</p>
						</div>
					</Feature>
					<Feature
						title="Crashed services come back"
						text="Turn on the supervisor and a service that stops is restarted at once, then with growing pauses."
						class="lg:col-span-5"
					>
						<RestartPauses />
					</Feature>
					<Feature
						title="Backups move without broken links"
						text="The old address is replaced through the whole database. Serialized values get their lengths rewritten, so they stay valid."
						class="lg:col-span-7"
					>
						<RewrittenAddress />
					</Feature>
					<Feature
						title="Errors come with the fix"
						text="Each one says what failed and which command to run."
						class="lg:col-span-4"
					>
						<div class="flex gap-2.5 p-5.5">
							<span
								class="mt-1.5 size-2 shrink-0 rounded-full bg-screen-bad"
								aria-hidden="true"
							/>
							<div>
								<p>MySQL is running. Stop it first, then retry.</p>
								<p class="mt-3 font-mono text-[0.8125rem]">
									<span class="text-screen-muted">fix:</span> wsv stack stop
									mysql
								</p>
							</div>
						</div>
					</Feature>
					<Feature
						title="Test mail stays home"
						text="Point WordPress at Mailpit and read what it sends in your browser."
						class="lg:col-span-4"
					>
						<div class="divide-y divide-screen-line pt-1 *:px-4.5 *:py-2.5">
							<p class="font-mono text-[0.8125rem] text-screen-muted">
								127.0.0.1:8025
							</p>
							<p class="font-semibold">New order #104</p>
							<p>Reset your password</p>
						</div>
					</Feature>
					<Feature
						title="Lives in the tray"
						text="Close the window and start or stop any service from its icon."
						class="lg:col-span-4"
					>
						<div class="bg-screen-menu py-3 leading-[1.95]">
							<For each={["Nginx", "PHP FastCGI", "MySQL"]}>
								{(service) => (
									<p class="flex gap-2.5 px-3.5">
										<span aria-hidden="true">✓</span>
										{service}
									</p>
								)}
							</For>
							<p class="mt-2 border-t border-screen-menu-line pt-1.5 pl-9">
								Stop all
							</p>
						</div>
					</Feature>
				</div>
			</div>
		</section>
	);
}
