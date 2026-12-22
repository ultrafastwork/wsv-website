import { Script } from "@solidjs/meta";
import { serializeJsonLd } from "~/shared/seo";

/** Structured data in the <head>; one block per page. */
export default function JsonLd(props: { data: object }) {
	return (
		<Script key="json-ld" type="application/ld+json">
			{serializeJsonLd(props.data)}
		</Script>
	);
}
