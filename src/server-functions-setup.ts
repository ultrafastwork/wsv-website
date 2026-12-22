// Loaded before any server function is dispatched (`serverFunctions.serverSetup`
// in vite.config.ts).
//
// query() is what marks a server function as readable with GET, and it does so
// when its module loads. Page modules load on first render, so without this
// line a client navigation right after a restart would be answered 405.
import.meta.glob("./functions/*.ts", { eager: true });
