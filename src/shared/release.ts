// Reaches the browser: keep validation and fetching in src/server/.

/** What pages need to know about the newest wsv release. */
export interface Release {
	version: string;
	/** ISO date-time. */
	publishedAt: string;
	notesUrl: string;
	/** The Windows zip. */
	download: { url: string; size: number; sha256: string | null };
}

/** 10081853 → "10.1 MB". */
export const formatMegabytes = (bytes: number) =>
	`${(bytes / 1_000_000).toFixed(1)} MB`;
