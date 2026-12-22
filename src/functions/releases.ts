// Server functions the UI reads through. Each one is a PUBLIC endpoint.
import { query } from "@solidjs/router";
import { latestRelease } from "~/server/releases";

export const getLatestRelease = query(async () => {
	"use server";
	return latestRelease();
}, "latest-release");
