import { readFile } from "node:fs/promises";

const html = await readFile("dist/index.html", "utf8");
const wrangler = await readFile("wrangler.toml", "utf8");
const metadata = JSON.parse(await readFile("dist/build-metadata.json", "utf8"));

const checks = {
  "wrangler names the Pages project": /name\s*=\s*"bleak-static-site"/.test(
    wrangler,
  ),
  "wrangler declares output directory":
    /pages_build_output_dir\s*=\s*"\."/.test(wrangler),
  "build metadata has commit":
    typeof metadata.commit === "string" && metadata.commit.length > 0,
  "build metadata is injected into HTML": /name="build-commit"/.test(html),
  "HTML has meta description":
    /<meta\s+name="description"\s+content="[^"]+"/i.test(html),
  "site links back to source repository":
    /github\.com\/bleakeatin\/bleak-static-site/.test(html),
};

let failed = false;
for (const [name, passed] of Object.entries(checks)) {
  console.log(`${passed ? "✓" : "✗"} ${name}`);
  failed ||= !passed;
}

if (failed) {
  process.exitCode = 1;
}
