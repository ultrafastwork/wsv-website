import { describe, expect, it } from "vitest";
import { formatMegabytes } from "~/shared/release";
import { FALLBACK_RELEASE, parseGitHubRelease } from "./release-data";

const base = "https://github.com/ultrafastwork/wsv/releases";
const answer = (zipUrl: string, name = "wsv-0.3.0-windows-x86_64.zip") => ({
	tag_name: "v0.3.0",
	published_at: "2027-01-05T10:00:00Z",
	html_url: `${base}/tag/v0.3.0`,
	assets: [
		{
			name: "latest.json",
			size: 1,
			browser_download_url: `${base}/download/v0.3.0/latest.json`,
		},
		{
			name,
			size: 14_000_000,
			browser_download_url: zipUrl,
			digest: "sha256:abc",
		},
	],
});

describe("parseGitHubRelease", () => {
	it("picks the Windows zip", () => {
		const url = `${base}/download/v0.3.0/wsv-0.3.0-windows-x86_64.zip`;
		expect(parseGitHubRelease(answer(url))).toEqual({
			version: "0.3.0",
			publishedAt: "2027-01-05T10:00:00Z",
			notesUrl: `${base}/tag/v0.3.0`,
			download: { url, size: 14_000_000, sha256: "abc" },
		});
	});

	it("refuses a download from anywhere else", () => {
		expect(
			parseGitHubRelease(
				answer("https://evil.example/wsv-0.3.0-windows-x86_64.zip"),
			),
		).toBeNull();
	});

	it("refuses a release without a Windows zip, and other answers", () => {
		expect(
			parseGitHubRelease(answer(`${base}/download/x.tar.gz`, "x.tar.gz")),
		).toBeNull();
		expect(parseGitHubRelease({ message: "rate limited" })).toBeNull();
	});
});

it("formats the download's size", () => {
	expect(formatMegabytes(FALLBACK_RELEASE.download.size)).toBe("10.1 MB");
});
