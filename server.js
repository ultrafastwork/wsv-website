// Production entry for `pnpm start:prod` and pm2.
// The generated dist/server/node.js only listens when it is process.argv[1].
// pm2 in fork mode runs scripts through its own container, so that check
// fails and the app would show "online" without listening. Importing it and
// calling serve() works in both cases.
import { serve } from "./dist/server/node.js";

serve({
	port: Number(process.env.PORT || 7813),
	host: process.env.HOST || "127.0.0.1",
});
