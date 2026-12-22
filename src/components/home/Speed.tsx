import { For } from "solid-js";
import { BENCHMARKS, GUARANTEES } from "~/content/home";

const LONGEST = Math.max(...BENCHMARKS.map((run) => run.before));
const share = (ms: number) => ({ width: `${(ms / LONGEST) * 100}%` });

export default function Speed() {
	return (
		<section class="bg-brand text-on-brand">
			<div class="column pt-21 pb-18 lg:pt-34">
				<div class="grid gap-x-22 gap-y-14 lg:grid-cols-[1fr_1.2fr] lg:items-end">
					<h2>
						<span class="block text-figure">
							26<span class="text-[0.42em] tracking-tight"> ms</span>
						</span>{" "}
						<span class="mt-9 block max-w-80 text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.08] tracking-tight">
							to check every service you run
						</span>
					</h2>
					<div class="grid gap-6.5">
						<For each={BENCHMARKS}>
							{(run) => (
								<div>
									<p class="mb-2 font-mono text-[0.9375rem] font-medium">
										{run.command}
									</p>
									<div class="grid grid-cols-[1fr_4.5rem] items-center gap-x-3.5 gap-y-1 text-[0.9375rem]">
										<div
											class="h-5.5 rounded-xs bg-on-brand"
											style={share(run.now)}
										/>
										<p class="font-semibold">{run.now} ms</p>
										<div
											class="h-5.5 rounded-xs bg-on-brand/25"
											style={share(run.before)}
										/>
										<p>{run.before} ms</p>
									</div>
								</div>
							)}
						</For>
						<p class="text-[0.9375rem]">
							Dark bars are wsv, written in Rust. Pale bars are the Node.js
							version it replaced. Measured on the author's Windows 11 PC.
						</p>
					</div>
				</div>
				<ul class="mt-21 grid gap-x-6 gap-y-5 border-t border-on-brand/35 pt-5.5 sm:grid-cols-2 lg:grid-cols-4">
					<For each={GUARANTEES}>
						{(item) => (
							<li class="text-base leading-normal">
								<h3 class="mb-1 text-lg font-semibold">{item.title}</h3>
								{item.text}
							</li>
						)}
					</For>
				</ul>
			</div>
		</section>
	);
}
