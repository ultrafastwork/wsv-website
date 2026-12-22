import ribbon from "~/assets/ribbon.svg";

/** Fills its positioned parent. */
export default function RibbonArt() {
	return (
		<img
			src={ribbon}
			alt=""
			width="1600"
			height="800"
			class="absolute inset-0 size-full object-cover"
		/>
	);
}
