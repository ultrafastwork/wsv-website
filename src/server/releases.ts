import "server-only";
import type { Release } from "~/shared/release";
import { FALLBACK_RELEASE, parseGitHubRelease } from "./release-data";

const LATEST_URL =
	"https://api.github.com/repos/ultrafastwork/wsv/releases/latest";
/** GitHub allows 60 unauthenticated requests an hour per IP address. */
const FRESH_MS = 15 * 60 * 1000;
const TIMEOUT_MS = 3000;

let known: Release = FALLBACK_RELEASE;
let checkedAt = 0;
let checking: Promise<void> | null = null;

async function check(): Promise<void> {
	try {
		const response = await fetch(LATEST_URL, {
			headers: {
				Accept: "application/vnd.github+json",
				"User-Agent": "website",
			},
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
		const release = parseGitHubRelease(await response.json());
		if (!release) throw new Error("GitHub's answer has no usable download");
		known = release;
	} catch (error) {
		// Keep what we have; a download link must always work.
		console.warn("[releases]", error instanceof Error ? error.message : error);
	} finally {
		checkedAt = Date.now();
		checking = null;
	}
}

/**
 * The newest release. Only the first visitor after a start waits for GitHub
 * (at most 3 s); later a stale answer is returned at once and refreshed in
 * the background.
 */
export async function latestRelease(): Promise<Release> {
	const first = checkedAt === 0;
	if (Date.now() - checkedAt > FRESH_MS) checking ??= check();
	if (first && checking) await checking;
	return known;
}
