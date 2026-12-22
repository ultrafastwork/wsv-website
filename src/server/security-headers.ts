// Security headers for every response the app handler gives. Pure functions.

/** A per-request nonce for inline and module scripts. */
export function createNonce(): string {
	const bytes = new Uint8Array(16);
	crypto.getRandomValues(bytes);
	return Buffer.from(bytes).toString("base64");
}

/**
 * Scripts need the request's nonce; `'strict-dynamic'` lets those scripts load
 * the app's chunks. Everything else comes from this site only: no third-party
 * fonts, images, analytics or embeds. Dev also allows Vite's HMR websocket.
 */
export function contentSecurityPolicy(nonce: string, dev: boolean): string {
	return [
		"default-src 'self'",
		`script-src 'nonce-${nonce}' 'strict-dynamic'`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data:",
		"font-src 'self'",
		dev ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
		"object-src 'none'",
		"base-uri 'none'",
		"form-action 'self'",
		"frame-ancestors 'none'",
	].join("; ");
}

export function applySecurityHeaders(
	headers: Headers,
	options: { nonce: string; dev: boolean },
): void {
	headers.set(
		"Content-Security-Policy",
		contentSecurityPolicy(options.nonce, options.dev),
	);
	headers.set("X-Content-Type-Options", "nosniff");
	headers.set("X-Frame-Options", "DENY");
	headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
}
