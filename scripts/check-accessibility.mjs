import { readFile } from "node:fs/promises";

const [file = "dist/index.html"] = process.argv.slice(2);
const html = await readFile(file, "utf8");

const checks = {
  "document has a language": /<html[^>]+lang="[a-z-]+"/i.test(html),
  "document has a title": /<title>[^<]+<\/title>/i.test(html),
  "document has a main landmark": /<main\b/i.test(html),
  "hero heading is referenced by aria-labelledby":
    /aria-labelledby="title"/i.test(html) && /<h1 id="title"/i.test(html),
  "status region announces politely": /aria-live="polite"/i.test(html),
  "no unlabeled aria-label sections": !/aria-label="\s*"/i.test(html),
};

let failed = false;
for (const [name, passed] of Object.entries(checks)) {
  console.log(`${passed ? "✓" : "✗"} ${name}`);
  failed ||= !passed;
}

if (failed) {
  process.exitCode = 1;
}
