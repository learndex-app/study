/**
 * Submit recently changed blog URLs to IndexNow. Gated: local builds skip,
 * production builds need CF_PAGES=1 or --force, plus INDEXNOW_KEY/SITE_URL.
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const sitemapPath = `${root}/dist/sitemap.xml`;
const key = process.env.INDEXNOW_KEY || "e6d68b27bd5943e0921e5a57d52c17e8";
const host = (process.env.SITE_URL || "https://learndex.app")
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
const keyLocation =
    process.env.INDEXNOW_KEY_LOCATION ||
    `${process.env.SITE_URL || "https://learndex.app"}/${key}.txt`;

if (!existsSync(sitemapPath)) {
    console.log("indexnow: no dist/sitemap.xml — skipping.");
    process.exit(0);
}
if (!key) {
    console.log("indexnow: INDEXNOW_KEY not set — skipping.");
    process.exit(0);
}
const onPages =
    process.env.CF_PAGES === "1" || Boolean(process.env.CF_PAGES_BRANCH);
if (!onPages && !force) {
    console.log("indexnow: not on CI — skipping (use --force for local test).");
    process.exit(0);
}

const xml = readFileSync(sitemapPath, "utf8");
const entries = [
    ...xml.matchAll(
        /<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g,
    ),
].map((match) => ({ loc: match[1].trim(), lastmod: (match[2] ?? "").trim() }));
const cutoff = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
const isPost = (loc) =>
    new URL(loc).pathname.split("/").filter(Boolean).length === 3;
const urls = entries
    .filter((entry) => entry.lastmod >= cutoff && isPost(entry.loc))
    .map((entry) => entry.loc);

console.log(`indexnow: ${urls.length} changed post url(s)`);
if (dryRun || !urls.length) process.exit(0);

const payload = JSON.stringify({ host, key, keyLocation, urlList: urls });
for (const endpoint of [
    "https://api.indexnow.org/IndexNow",
    "https://www.bing.com/indexnow",
]) {
    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
        });
        console.log(`indexnow: ${endpoint} -> ${response.status}`);
        if (response.ok) break;
    } catch (error) {
        console.warn(
            `indexnow: ${endpoint} failed: ${error?.message ?? error}`,
        );
    }
}
