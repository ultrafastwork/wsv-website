import { Link, Meta, Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { Show } from "solid-js";
import {
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_TAGLINE,
	SITE_URL,
} from "~/content/site";
import { normalizePath } from "~/shared/seo";

/** The <head> of one page. Every page renders exactly one. */
export default function PageMeta(props: {
	/** Without it: the home page's title. */
	title?: string;
	description?: string;
	/** For example "noindex". Such a page gets no canonical URL. */
	robots?: string;
	/** Share picture, 1200 x 630: a path in public/. */
	image?: { src: string; alt: string };
}) {
	const location = useLocation();
	const title = () =>
		props.title
			? `${props.title} | ${SITE_NAME}`
			: `${SITE_NAME}: ${SITE_TAGLINE}`;
	const description = () => props.description ?? SITE_DESCRIPTION;
	const canonical = () =>
		SITE_URL && !props.robots?.includes("noindex")
			? new URL(normalizePath(location.pathname), SITE_URL).href
			: null;
	const image = () => (SITE_URL && props.image ? props.image : null);

	return (
		<>
			<Title>{title()}</Title>
			<Meta name="description" content={description()} />
			<Show when={props.robots}>
				{(robots) => <Meta name="robots" content={robots()} />}
			</Show>
			<Show when={canonical()}>
				{(url) => (
					<>
						<Link rel="canonical" href={url()} />
						<Meta property="og:url" content={url()} />
					</>
				)}
			</Show>
			<Meta property="og:type" content="website" />
			<Meta property="og:site_name" content={SITE_NAME} />
			<Meta property="og:locale" content="en_US" />
			<Meta property="og:title" content={title()} />
			<Meta property="og:description" content={description()} />
			<Meta
				name="twitter:card"
				content={image() ? "summary_large_image" : "summary"}
			/>
			<Show when={image()}>
				{(picture) => (
					<>
						<Meta
							property="og:image"
							content={new URL(picture().src, SITE_URL).href}
						/>
						<Meta property="og:image:alt" content={picture().alt} />
						<Meta property="og:image:width" content="1200" />
						<Meta property="og:image:height" content="630" />
					</>
				)}
			</Show>
		</>
	);
}
