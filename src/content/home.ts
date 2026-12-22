// Facts shown on the home page. Each one is true in the wsv repository; see
// .agents/docs/product.md for where to check them.

/** `wsv stack status`, as printed for a running stack. */
export const STACK_STATUS = [
	{ name: "nginx", version: "1.31.11", ports: ":80" },
	{ name: "php", version: "8.6.1", ports: ":9000-9003" },
	{ name: "mysql", version: "8.4.13", ports: ":3306" },
	{ name: "valkey", version: "9.2.2", ports: ":6379" },
	{ name: "mailpit", version: "1.35.1", ports: ":1025,8025" },
] as const;

export const NGINX_VERSION = "1.31.11";

/** PHP pools side by side; an example site names one by its index. */
export const PHP_POOLS = [
	{ name: "PHP 8.6", ports: "ports 9000-9003" },
	{ name: "PHP 8.3", ports: "ports 18300-18303" },
] as const;

export const EXAMPLE_SITES = [
	{
		host: "shop.local",
		note: "PHP 8.6, the default",
		pool: 0,
		command: "wsv site php shop default",
	},
	{
		host: "blog.local",
		note: "PHP 8.6, the default",
		pool: 0,
		command: "wsv site php blog default",
	},
	{
		host: "legacy.local",
		note: "pinned to PHP 8.3",
		pool: 1,
		command: "wsv site php legacy 8.3",
	},
] as const;

export const BACKENDS = [
	{ name: "MySQL", address: "127.0.0.1:3306" },
	{ name: "Valkey", address: "127.0.0.1:6379" },
	{ name: "Mailpit", address: "127.0.0.1:1025" },
] as const;

/** Ways to make a site, and what each one leaves behind. */
export const SITE_SOURCES = [
	{
		title: "A fresh WordPress",
		text: "Database, files, certificate and address, ready to log in.",
		command: "wsv site create shop --https",
		result: [
			["Folder", "C:/www/shop"],
			["Address", "https://shop.local"],
			["Database", "shop, with a user of its own"],
			["Certificate", "signed by your local CA"],
			["Hosts entry", "127.0.0.1 shop.local"],
			["WordPress", "latest, checksum verified"],
		],
	},
	{
		title: "A backup you already have",
		text: "Point it at a zip or tar of the files and a database dump.",
		command: "wsv site create old --from D:\\Backups\\old.zip",
		result: [
			["Files", "unpacked into C:/www/old"],
			["Dump", "imported as the site's own user"],
			["Address", "old one replaced everywhere"],
			["wp-config", "points at the new database"],
			["WordPress", "keeps the version it had"],
			["Users", "kept as they were"],
		],
	},
	{
		title: "An All-in-One WP Migration file",
		text: "wsv reads .wpress files without the plugin.",
		command: "wsv site create moved --from D:\\Backups\\site.wpress",
		result: [
			["WordPress", "the release it was exported from"],
			["wp-content", "restored from the backup"],
			["Tables", "back under their own prefix"],
			["wp-config", "written new"],
			["Address", "http://moved.local"],
			["Hosts entry", "127.0.0.1 moved.local"],
		],
	},
] as const;

/** Milliseconds, from wsv's README ("Releases"), on the author's PC. */
export const BENCHMARKS = [
	{ command: "wsv stack status", now: 26, before: 720 },
	{ command: "wsv site list", now: 13, before: 158 },
	{ command: "wsv --version", now: 10, before: 147 },
] as const;

export const GUARANTEES = [
	{
		title: "Local only",
		text: "Every service listens on 127.0.0.1, out of your network's reach.",
	},
	{
		title: "Checked downloads",
		text: "Each one must match its SHA-256 hash before it's unpacked.",
	},
	{
		title: "Signed updates",
		text: "The app refuses any update without wsv's signature.",
	},
	{
		title: "About 2 MB",
		text: "is all the memory the supervisor takes.",
	},
] as const;
