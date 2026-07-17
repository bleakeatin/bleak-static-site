import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const args = process.argv.slice(2);
const rootArg = args.find((arg) => !arg.startsWith("--")) ?? "dist";
const portFlagIndex = args.indexOf("--port");
const portArg =
  portFlagIndex >= 0 ? args[portFlagIndex + 1] : (args[1] ?? "4174");
const root = resolve(rootArg);
const port = Number(portArg);

if (!Number.isInteger(port) || port < 0 || port >= 65536) {
  throw new Error(`Invalid port: ${portArg}`);
}

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function resolveAssetPath(urlPath) {
  const decodedPath = decodeURIComponent(
    new URL(urlPath, "http://localhost").pathname,
  );
  const normalizedPath = normalize(decodedPath).replace(/^([/\\])+/, "");
  const candidate = resolve(join(root, normalizedPath || "index.html"));

  if (candidate !== root && !candidate.startsWith(`${root}${sep}`)) {
    return null;
  }

  return candidate;
}

const server = createServer(async (request, response) => {
  const assetPath = resolveAssetPath(request.url ?? "/");
  if (!assetPath) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  const filePath = (await stat(assetPath).catch(() => null))?.isDirectory()
    ? join(assetPath, "index.html")
    : assetPath;
  const fileInfo = await stat(filePath).catch(() => null);

  if (!fileInfo?.isFile()) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  response.writeHead(200, {
    "content-type":
      contentTypes[extname(filePath)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  createReadStream(filePath).pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Serving ${root} at http://127.0.0.1:${port}`);
});
