// pm2 process for production (.agents/docs/deployments/Deployment-&-Git-Workflow.md).
// CloudPanel's nginx proxies the site's domain to 127.0.0.1:7813.
//
// The deploy (scripts/deploy/release.sh) sets WSV_WEBSITE_APP_DIR to the
// stable `current` symlink, so pm2 stores `current/server.js` and every
// restart runs whichever release `current` points to. Without it (a manual
// `pm2 start ecosystem.config.cjs`), this file's own folder is used.
module.exports = {
	apps: [
		{
			name: "wsv-website",
			cwd: process.env.WSV_WEBSITE_APP_DIR || __dirname,
			// server.js calls serve(); pm2 cannot start dist/server/node.js
			// directly (it only listens when it is process.argv[1]).
			script: "server.js",
			// .env never overrides the values below (PORT, HOST, NODE_ENV).
			node_args: "--env-file-if-exists=.env",
			instances: 1,
			exec_mode: "fork",
			// Crash restarts back off, so a broken start does not spin.
			exp_backoff_restart_delay: 200,
			env_production: {
				NODE_ENV: "production",
				PORT: 7813,
				HOST: "127.0.0.1",
			},
		},
	],
};
