import { createSignal, onCleanup } from "solid-js";
import { INSTALL_COMMAND } from "~/content/site";

const LABELS = { idle: "Copy", copied: "Copied", failed: "Press Ctrl+C" };

/** The install command with a copy button. */
export default function InstallCommand() {
	const [state, setState] = createSignal<keyof typeof LABELS>("idle");
	let command!: HTMLElement;
	let timer: ReturnType<typeof setTimeout> | undefined;
	onCleanup(() => clearTimeout(timer));

	const copy = async () => {
		clearTimeout(timer);
		try {
			await navigator.clipboard.writeText(INSTALL_COMMAND);
			setState("copied");
		} catch {
			// No clipboard access: select the command, so the keyboard can copy it.
			getSelection()?.selectAllChildren(command);
			setState("failed");
		}
		timer = setTimeout(() => setState("idle"), 2500);
	};

	return (
		<div class="flex items-center gap-3 rounded-lg border border-line-strong bg-panel p-1.5 pl-4">
			<code
				ref={command}
				tabindex="0"
				class="min-w-0 flex-1 scrollbar-none overflow-x-auto text-[0.84375rem] leading-[2.875rem] whitespace-nowrap"
			>
				{INSTALL_COMMAND}
			</code>
			<button
				type="button"
				class="min-h-12 min-w-20 rounded-md bg-brand px-5 text-[0.9375rem] font-semibold whitespace-nowrap text-on-brand hover:bg-brand-hover"
				onClick={() => void copy()}
			>
				<span aria-live="polite">{LABELS[state()]}</span>
			</button>
		</div>
	);
}
