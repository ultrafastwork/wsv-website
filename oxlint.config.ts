import solidV2 from "eslint-plugin-solid/configs/v2";
import { defineConfig } from "oxlint";

// Solid 2 rules from eslint-plugin-solid, run by oxlint as a JS plugin.
export default defineConfig({
	jsPlugins: ["eslint-plugin-solid"],
	ignorePatterns: ["dist"],
	settings: solidV2.settings,
	rules: solidV2.rules,
});
