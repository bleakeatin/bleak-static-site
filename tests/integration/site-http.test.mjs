import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const port = 4173;
const origin = `http://127.0.0.1:${port}`;

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      // Server is not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Timed out waiting for integration test server");
}

test("built site is served over HTTP with expected assets and metadata", async (t) => {
  const server = spawn(
    process.execPath,
    ["scripts/serve-static.mjs", "dist", String(port)],
    {
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  t.after(() => server.kill());

  server.once("exit", (code) => {
    if (code && code !== 0 && code !== null) {
      console.error(`integration server exited with ${code}`);
    }
  });

  await waitForServer();

  const htmlResponse = await fetch(origin);
  const html = await htmlResponse.text();

  assert.equal(htmlResponse.status, 200);
  assert.match(htmlResponse.headers.get("content-type") ?? "", /text\/html/);
  assert.match(html, /<title>Bleak Static Site<\/title>/);
  assert.match(html, /name="build-commit"/);

  const cssResponse = await fetch(`${origin}/styles.css`);
  assert.equal(cssResponse.status, 200);
  assert.match(cssResponse.headers.get("content-type") ?? "", /text\/css/);
  assert.match(await cssResponse.text(), /--accent/);

  const jsResponse = await fetch(`${origin}/script.js`);
  assert.equal(jsResponse.status, 200);
  assert.match(jsResponse.headers.get("content-type") ?? "", /javascript/);
  assert.equal(
    await jsResponse.text(),
    await readFile("dist/script.js", "utf8"),
  );

  server.kill();
  await once(server, "exit");
});
