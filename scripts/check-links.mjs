import { access, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const [file = "dist/index.html"] = process.argv.slice(2);
const html = await readFile(file, "utf8");
const baseDir = dirname(file);
const localRefs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)]
  .map((match) => match[1])
  .filter((href) => !/^[a-z]+:/i.test(href));

let failed = false;
for (const ref of localRefs) {
  const target = join(baseDir, ref.replace(/^\.\//, ""));
  try {
    await access(target);
    console.log(`✓ ${ref}`);
  } catch {
    console.error(`✗ missing local asset: ${ref}`);
    failed = true;
  }
}

if (localRefs.length === 0) {
  console.error(
    "✗ no local assets were discovered; the test may be misconfigured",
  );
  failed = true;
}

if (failed) {
  process.exitCode = 1;
}
