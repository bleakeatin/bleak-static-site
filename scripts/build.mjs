import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const buildMetadata = {
  builtAt: new Date().toISOString(),
  commit: process.env.GITHUB_SHA ?? "local",
  ref: process.env.GITHUB_REF_NAME ?? "local",
};

await mkdir("dist", { recursive: true });
await Promise.all([
  copyFile("styles.css", "dist/styles.css"),
  copyFile("script.js", "dist/script.js"),
]);

const html = await readFile("index.html", "utf8");
const withMetadata = html.replace(
  "</head>",
  `  <meta name="build-commit" content="${buildMetadata.commit}" />\n    <meta name="build-ref" content="${buildMetadata.ref}" />\n    <meta name="build-time" content="${buildMetadata.builtAt}" />\n  </head>`,
);

await writeFile("dist/index.html", withMetadata);
await writeFile(
  "dist/build-metadata.json",
  `${JSON.stringify(buildMetadata, null, 2)}\n`,
);
