import type { RouteDefinition } from "@solidjs/router";
import { createMemo } from "solid-js";
import CreateSite from "~/components/home/CreateSite";
import Features from "~/components/home/Features";
import Hero from "~/components/home/Hero";
import Install from "~/components/home/Install";
import NewSiteForm from "~/components/home/NewSiteForm";
import RequestPath from "~/components/home/RequestPath";
import Speed from "~/components/home/Speed";
import SiteFooter from "~/components/layout/SiteFooter";
import SiteHeader from "~/components/layout/SiteHeader";
import JsonLd from "~/components/seo/JsonLd";
import PageMeta from "~/components/seo/PageMeta";
import { LICENSE_URL, SITE_DESCRIPTION, SITE_NAME } from "~/content/site";
import { getLatestRelease } from "~/functions/releases";

export const route = {
	preload: () => void getLatestRelease(),
} satisfies RouteDefinition;

export default function Home() {
	const release = createMemo(() => getLatestRelease());

	return (
		<>
			<PageMeta
				image={{
					src: "/share.png",
					alt: "wsv: your whole web stack, native on Windows",
				}}
			/>
			<JsonLd
				data={{
					"@context": "https://schema.org",
					"@type": "SoftwareApplication",
					name: SITE_NAME,
					description: SITE_DESCRIPTION,
					applicationCategory: "DeveloperApplication",
					operatingSystem: "Windows 11",
					softwareVersion: release().version,
					downloadUrl: release().download.url,
					license: LICENSE_URL,
				}}
			/>
			<SiteHeader />
			<main>
				<Hero />
				<RequestPath />
				<CreateSite />
				<NewSiteForm />
				<Features />
				<Speed />
				<Install release={release()} />
			</main>
			<SiteFooter />
		</>
	);
}
