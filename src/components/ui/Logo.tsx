import mark from "~/assets/mark.svg";

/** The folded W. Without `alt` it is decoration beside the name. */
export default function Logo(props: { width: number; alt?: string }) {
	return (
		<img
			src={mark}
			alt={props.alt ?? ""}
			width={props.width}
			height={Math.round((props.width * 1051) / 1729)}
		/>
	);
}
