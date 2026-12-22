import { HydrationScript } from "@solidjs/web";
import type { ParentProps } from "solid-js";
import displayFont from "@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2?url";
import textFont from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url";
import { SITE_NAME } from "~/content/site";

// The HTML shell, rendered on the server only; it ships no client JS.
// Per-page tags (title, description, Open Graph…) belong to PageMeta: a tag
// written here as well would appear twice.
export default function Document(props: ParentProps) {
	return (
		<html lang="en">
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<meta name="theme-color" content="#070707" />
				<link rel="icon" href="/favicon.ico" sizes="32x32" />
				<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
				<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
				{/* The two fonts of the first screen. */}
				<link
					rel="preload"
					href={displayFont}
					as="font"
					type="font/woff2"
					crossorigin="anonymous"
				/>
				<link
					rel="preload"
					href={textFont}
					as="font"
					type="font/woff2"
					crossorigin="anonymous"
				/>
				{/* Fallback for a page without <Title>. */}
				<title>{SITE_NAME}</title>
				<HydrationScript />
			</head>
			<body>{props.children}</body>
		</html>
	);
}
