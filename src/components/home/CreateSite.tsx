import { createSignal, For } from "solid-js";
import SectionHead from "~/components/ui/SectionHead";
import { SITE_SOURCES } from "~/content/home";

export default function CreateSite() {
	const [selected, setSelected] = createSignal(0);
	const source = () => SITE_SOURCES[selected()] ?? SITE_SOURCES[0];

	return (
		<section id="sites" class="column pb-21 lg:pb-34">
			<SectionHead
				title="One command, one working site"
				text="wsv asks its questions first, then does the work. If a step fails, it removes everything it already made."
			/>
			<div class="grid overflow-hidden rounded-[0.875rem] border border-line bg-panel lg:grid-cols-[1fr_1.12fr]">
				<div class="flex flex-col divide-y divide-line">
					<For each={SITE_SOURCES}>
						{(option, index) => (
							<button
								type="button"
								aria-pressed={selected() === index() ? "true" : "false"}
								onClick={() => setSelected(index())}
								class={[
									"flex-1 p-5 text-left -outline-offset-4! lg:px-7.5 lg:py-6.5",
									selected() === index()
										? "bg-brand text-on-brand outline-on-brand!"
										: "hover:bg-raised",
								]}
							>
								<span class="block text-[1.3125rem] font-semibold tracking-tight">
									{option.title}
								</span>
								<span
									class={[
										"mt-1 block text-base",
										{ "text-muted": selected() !== index() },
									]}
								>
									{option.text}
								</span>
							</button>
						)}
					</For>
				</div>
				<div
					aria-live="polite"
					class="border-t border-line bg-page p-4.5 lg:border-t-0 lg:border-l lg:p-7.5"
				>
					<code class="block text-[0.9375rem] leading-relaxed wrap-anywhere">
						<span class="text-accent">PS&gt;</span> {source().command}
					</code>
					<dl class="mt-5.5 divide-y divide-line rounded-lg border border-line bg-panel text-[0.9375rem]">
						<For each={source().result}>
							{([label, value]) => (
								<div class="grid grid-cols-[1.625rem_1fr] items-baseline px-4 py-3 sm:grid-cols-[1.625rem_7.375rem_1fr]">
									<svg
										aria-hidden="true"
										viewBox="0 0 13 10"
										fill="none"
										class="w-3.25 stroke-ok stroke-2"
									>
										<path d="M1 5l4 4 7-8" />
									</svg>
									<dt class="text-muted">{label}</dt>
									<dd class="col-start-2 font-mono text-sm wrap-anywhere sm:col-start-3">
										{value}
									</dd>
								</div>
							)}
						</For>
					</dl>
				</div>
			</div>
		</section>
	);
}
