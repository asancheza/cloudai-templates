import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = await realpath(fileURLToPath(new URL("../dist/", import.meta.url)));
const port = Number(process.env.PORT || 4173);
const prefix = process.env.BASE_PATH || "/";
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be between 1 and 65535");
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(prefix)) throw new Error("BASE_PATH must be / or a path such as /cloudai-templates/");
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".md": "text/plain", ".txt": "text/plain", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
      return;
    }
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (!pathname.startsWith(prefix)) { res.writeHead(404).end("Not found"); return; }
    const requested = resolve(root, pathname.slice(prefix.length), pathname.endsWith("/") ? "index.html" : "");
    const path = await realpath(requested);
    const inside = relative(root, path);
    if (inside === ".." || inside.startsWith(`..${sep}`) || !(await stat(path)).isFile()) {
      res.writeHead(404).end("Not found");
      return;
    }
    const content = await readFile(path);
    res.writeHead(200, {
      "Content-Type": `${mime[extname(path)] || "application/octet-stream"}; charset=utf-8`,
      "Content-Length": content.length, "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch (error) {
    if (["ENOENT", "ENOTDIR"].includes(error.code)) res.writeHead(404).end("Not found");
    else if (error instanceof URIError) res.writeHead(400).end("Invalid URL");
    else { console.error(error); res.writeHead(500).end("Unable to serve file"); }
  }
});
server.on("error", error => { console.error(error.message); process.exitCode = 1; });
server.listen(port, "127.0.0.1", () => console.log(`CloudAI Templates: http://127.0.0.1:${port}${prefix}`));
