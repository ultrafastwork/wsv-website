/** A section's heading with its lead beside it. */
export default function SectionHead(props: {
	title: string;
	text: string;
	/** Text color of the lead, when the section is not on the page color. */
	leadClass?: string;
}) {
	return (
		<div class="mb-9 grid gap-x-18 gap-y-5 lg:mb-15 lg:grid-cols-[1.5fr_1fr] lg:items-end">
			<h2 class="text-title">{props.title}</h2>
			<p class={["text-lg", props.leadClass ?? "text-muted"]}>{props.text}</p>
		</div>
	);
}
