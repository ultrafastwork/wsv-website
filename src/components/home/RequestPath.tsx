import type { JSX } from "@solidjs/web";
import { createSignal, For } from "solid-js";
import SectionHead from "~/components/ui/SectionHead";
import {
	BACKENDS,
	EXAMPLE_SITES,
	NGINX_VERSION,
	PHP_POOLS,
} from "~/content/home";

// The diagram's own units: 1000 wide (stretched to the column) and 452 tall
// (pixels), so the lines meet the boxes at every width.
const ROWS = [66, 226, 386];
const POOL_ROWS = [130, 322];
const MIDDLE = 226;

const curve = (x1: number, y1: number, x2: number, y2: number) => {
	const middle = (x1 + x2) / 2;
	return `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`;
};

/** Every line, with the site or the PHP pool whose requests travel it. */
const LINES: { path: string; site?: number; pool?: number }[] = [
	...ROWS.map((y, site) => ({ path: curve(230, y, 330, MIDDLE), site })),
	...POOL_ROWS.map((y, pool) => ({ path: curve(490, MIDDLE, 580, y), pool })),
	...POOL_ROWS.flatMap((y, pool) =>
		ROWS.map((to) => ({ path: curve(760, y, 840, to), pool })),
	),
];

/** Beside each other on a wide screen, a plain list on a phone. */
const NODE =
	"block w-full rounded-lg border px-4 py-3.5 text-left leading-[1.35] transition-colors lg:absolute lg:top-(--y) lg:-translate-y-1/2";
const ON = "border-selected-line bg-selected";
const OFF = "border-line bg-panel text-muted";

const at = (y: number | undefined): JSX.CSSProperties => ({ "--y": `${y}px` });

function Label(props: { name: string; running?: boolean }) {
	return (
		<span class="flex items-center justify-between gap-2 text-[1.0625rem] font-semibold">
			{props.name}
			<span
				class={["size-2 rounded-full bg-ok", { hidden: !props.running }]}
				aria-hidden="true"
			/>
		</span>
	);
}

function Detail(props: { children: JSX.Element }) {
	return (
		<span class="mt-0.5 block font-mono text-[0.8125rem] text-muted">
			{props.children}
		</span>
	);
}

export default function RequestPath() {
	const [selected, setSelected] = createSignal(2);
	const site = () => EXAMPLE_SITES[selected()] ?? EXAMPLE_SITES[0];

	return (
		<section id="path" class="column py-21 lg:py-34">
			<SectionHead
				title="Each site on the PHP it needs"
				text="Pin an old project to PHP 8.3 and leave the rest on 8.6. Both run side by side behind one Nginx. Pick a site to follow its requests."
			/>
			<div class="relative grid gap-2.5 lg:h-[452px]">
				<svg
					aria-hidden="true"
					viewBox="0 0 1000 452"
					preserveAspectRatio="none"
					fill="none"
					class="absolute inset-0 hidden size-full lg:block"
				>
					<For each={LINES}>
						{(line) => {
							const active = () =>
								line.site === selected() || line.pool === site().pool;
							return (
								<path
									d={line.path}
									vector-effect="non-scaling-stroke"
									class={
										active()
											? "animate-flow stroke-accent stroke-2 [stroke-dasharray:5_9] motion-reduce:animate-none"
											: "stroke-line"
									}
								/>
							);
						}}
					</For>
				</svg>
				<For each={EXAMPLE_SITES}>
					{(example, index) => (
						<button
							type="button"
							aria-pressed={selected() === index() ? "true" : "false"}
							onClick={() => setSelected(index())}
							style={at(ROWS[index()])}
							class={[
								NODE,
								"hover:border-accent lg:left-0 lg:w-[23%]",
								selected() === index() ? ON : OFF,
							]}
						>
							<Label name={example.host} />
							<Detail>{example.note}</Detail>
						</button>
					)}
				</For>
				<div
					style={at(MIDDLE)}
					class={[NODE, ON, "lg:left-[33%] lg:w-[16%] lg:py-11"]}
				>
					<Label name="Nginx" running />
					<Detail>{NGINX_VERSION}</Detail>
					<Detail>127.0.0.1:80</Detail>
					<Detail>127.0.0.1:443</Detail>
				</div>
				<For each={PHP_POOLS}>
					{(pool, index) => (
						<div
							style={at(POOL_ROWS[index()])}
							class={[
								NODE,
								"lg:left-[58%] lg:block lg:w-[18%]",
								site().pool === index() ? ON : [OFF, "hidden"],
							]}
						>
							<Label name={pool.name} running />
							<Detail>{pool.ports}</Detail>
							{/* Its four workers. */}
							<span
								aria-hidden="true"
								class={[
									"mt-3 grid h-1.5 grid-cols-4 gap-1.5 *:rounded-xs *:bg-current",
									site().pool === index() ? "text-accent" : "text-line-strong",
								]}
							>
								<span />
								<span />
								<span />
								<span />
							</span>
						</div>
					)}
				</For>
				<For each={BACKENDS}>
					{(backend, index) => (
						<div
							style={at(ROWS[index()])}
							class={[NODE, ON, "lg:left-[84%] lg:w-[16%]"]}
						>
							<Label name={backend.name} />
							<Detail>{backend.address}</Detail>
						</div>
					)}
				</For>
			</div>
			<p class="mt-8 font-mono text-[0.9375rem]" aria-live="polite">
				<span class="text-accent">PS&gt;</span> {site().command}
			</p>
		</section>
	);
}
