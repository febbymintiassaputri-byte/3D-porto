import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/grass.js", ["grass.js", "text/javascript; charset=utf-8"]],
  ["/profile-stickers.js", ["profile-stickers.js", "text/javascript; charset=utf-8"]],
  ...["profile-sticker-sheet-a", "profile-sticker-sheet-b", "cosmos-border"].map((name) => {
    const file = `assets/${name}.jpg`;
    return [`/${file}`, [file, "image/jpeg"]];
  }),
  ...["luna", "zea", "nara", "adam"].map((name) => {
    const file = `assets/preview-${name}.mp4`;
    return [`/${file}`, [file, "video/mp4"]];
  }),
  ...["garden-hills", "pink-camera", "gummy-stickers", "picnic-stickers", "thanks-grass", "architecture", "after-signal", "reality-club", "profile-photo", "project-luna", "project-zea", "project-nara", "project-adam"].map((name) => {
    const file = `assets/${name}.webp`;
    return [`/${file}`, [file, "image/webp"]];
  }),
]);

const port = Number(process.env.PORT ?? 4173);
createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const pathname = request.url?.split("?")[0];
  if (pathname === "/display-font") {
    for (const format of ["woff2", "woff"]) {
      try {
        const data = await readFile(new URL(`assets/guby-bambam.${format}`, import.meta.url));
        response.writeHead(200, { "Content-Type": `font/${format}`, "Content-Length": data.length, "Cache-Control": "no-cache" });
        response.end(request.method === "HEAD" ? undefined : data);
        return;
      } catch (error) {
        if (error.code !== "ENOENT") {
          response.writeHead(500).end();
          return;
        }
      }
    }
    response.writeHead(204, { "Cache-Control": "no-store" }).end();
    return;
  }
  const asset = assets.get(pathname);
  if (!asset) {
    response.writeHead(pathname === "/favicon.ico" ? 204 : 404).end();
    return;
  }
  try {
    const [file, type] = asset;
    const data = await readFile(new URL(file, import.meta.url));
    if (type === "video/mp4") {
      response.setHeader("Accept-Ranges", "bytes");
      if (request.headers.range) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        const start = range?.[1] ? Number(range[1]) : Math.max(0, data.length - Number(range?.[2]));
        const end = range?.[1] && range[2] ? Math.min(data.length - 1, Number(range[2])) : data.length - 1;
        if (!range || !Number.isSafeInteger(start) || start > end || start >= data.length) {
          response.writeHead(416, { "Content-Range": `bytes */${data.length}` }).end();
          return;
        }
        response.writeHead(206, {
          "Content-Type": type,
          "Content-Length": end - start + 1,
          "Content-Range": `bytes ${start}-${end}/${data.length}`,
          "Cache-Control": "no-cache",
        });
        response.end(request.method === "HEAD" ? undefined : data.subarray(start, end + 1));
        return;
      }
    }
    response.writeHead(200, { "Content-Type": type, "Content-Length": data.length, "Cache-Control": "no-cache" });
    response.end(request.method === "HEAD" ? undefined : data);
  } catch (error) {
    if (pathname === "/assets/profile-photo.webp" && error.code === "ENOENT") {
      response.writeHead(204, { "Cache-Control": "no-store" }).end();
      return;
    }
    response.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`Portofolio berjalan di http://127.0.0.1:${port}`));
