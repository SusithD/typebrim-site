import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/typebrim-site";
const dir = resolve("out");
const types = {
  ".svg": "image/svg+xml",
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    const file = resolve(
      dir,
      path.slice(base.length + 1) + (path.endsWith("/") ? "index.html" : ""),
    );
    if (!path.startsWith(base + "/") || !file.startsWith(dir + sep))
      throw Error();
    const data = await readFile(file);
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
    if (range) {
      const start = Number(range[1]);
      const end = range[2]
        ? Math.min(Number(range[2]), data.length - 1)
        : data.length - 1;
      if (start > end) return res.writeHead(416).end();
      res.writeHead(206, {
        "Content-Type": types[extname(file)],
        "Accept-Ranges": "bytes",
        "Content-Range": "bytes " + start + "-" + end + "/" + data.length,
        "Content-Length": end - start + 1,
      });
      return res.end(data.subarray(start, end + 1));
    }
    res.writeHead(200, {
      "Accept-Ranges": "bytes",
      "Content-Type": types[extname(file)] ?? "application/octet-stream",
      "Content-Length": data.length,
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(7493, "127.0.0.1");
