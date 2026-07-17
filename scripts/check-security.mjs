import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

const [root = "."] = process.argv.slice(2);
const ignored = new Set([".git", "node_modules", ".wrangler", "dist"]);
const secretPatterns = [
  /gh[pousr]_[A-Za-z0-9_]{20,}/,
  /CLOUDFLARE_API_TOKEN\s*=\s*['"]?[^\s'"]+/i,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /password\s*=\s*['"][^'"]+['"]/i,
];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(path);
    } else if (entry.isFile()) {
      const info = await stat(path);
      if (info.size <= 500_000) yield path;
    }
  }
}

let failed = false;
for await (const path of walk(root)) {
  const content = await readFile(path, "utf8").catch(() => "");
  for (const pattern of secretPatterns) {
    if (pattern.test(content)) {
      console.error(`✗ possible secret matched ${pattern} in ${path}`);
      failed = true;
    }
  }
}

if (!failed) {
  console.log("✓ no obvious secrets or private keys detected");
}

if (failed) {
  process.exitCode = 1;
}
