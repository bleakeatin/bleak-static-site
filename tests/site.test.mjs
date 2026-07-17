import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import vm from "node:vm";

test("home page exposes the expected capability-test content", async () => {
  const html = await readFile("index.html", "utf8");

  assert.match(html, /<title>Bleak Static Site<\/title>/);
  assert.match(html, /Cloudflare Pages capability test/);
  assert.match(html, /https:\/\/github\.com\/bleakeatin\/bleak-static-site/);
});

test("stylesheet defines the visual design tokens used by the page", async () => {
  const css = await readFile("styles.css", "utf8");

  for (const token of ["--bg", "--panel", "--text", "--accent", "--accent-2"]) {
    assert.match(css, new RegExp(`${token}\\s*:`));
  }
});

test("client script updates the runtime status message", async () => {
  const source = await readFile("script.js", "utf8");
  const timestamp = { textContent: "" };
  const sandbox = {
    document: {
      querySelector(selector) {
        assert.equal(selector, "#timestamp");
        return timestamp;
      },
    },
    Intl,
    Date,
  };

  vm.runInNewContext(source, sandbox);

  assert.match(
    timestamp.textContent,
    /Client-side JavaScript rendered successfully at /,
  );
});
