import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { mux } from "./film/mux.mjs";
import { movie } from "./film/story.mjs";
const width = 1600,
  height = 900,
  fps = 30,
  seconds = 22;
const input = async (path, type) =>
  "data:" + type + ";base64," + (await readFile(path)).toString("base64");
const assets = {};
for (const key of [
  "welcome",
  "selection",
  "suite",
  "css-preview",
  "retest",
  "result",
])
  assets[key] = await input(
    (process.env.TYPEBRIM_CAPTURES ?? "captures") + "/" + key + ".png",
    "image/png",
  );
assets.brand = await input("public/typebrim.svg", "image/svg+xml");
for (const font of ["geist", "geist-mono"])
  assets[font] = await input(
    `node_modules/@fontsource-variable/${font}/files/${font}-latin-wght-normal.woff2`,
    "font/woff2",
  );
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.route("http://localhost/**", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<!doctype html><body style="margin:0"><canvas width="1600" height="900"></canvas>',
    }),
  );
  await page.goto("http://localhost/");
  const poster = await page.evaluate(movie, { assets, width, height, fps });
  const decode = (x) => Buffer.from(x.split(",")[1], "base64");
  await writeFile("public/poster.webp", decode(poster));
  if (!process.argv.includes("--proof")) {
    const chunks = [];
    await page.exposeFunction("emitFrame", (chunk) => chunks.push(chunk));
    await page.evaluate(
      async ({ fps, seconds }) => {
        const canvas = document.querySelector("canvas");
        let failed = null;
        const writes = [];
        const encoder = new VideoEncoder({
          output(chunk) {
            const data = new Uint8Array(chunk.byteLength);
            chunk.copyTo(data);
            let text = "";
            for (let i = 0; i < data.length; i += 16384)
              text += String.fromCharCode(...data.subarray(i, i + 16384));
            writes.push(
              window.emitFrame({
                key: chunk.type === "key",
                ms: Math.round(chunk.timestamp / 1000),
                data: btoa(text),
              }),
            );
          },
          error(e) {
            failed = e.message;
          },
        });
        encoder.configure({
          codec: "vp09.00.41.08",
          width: canvas.width,
          height: canvas.height,
          framerate: fps,
          bitrate: 1820000,
          latencyMode: "quality",
          hardwareAcceleration: "prefer-software",
        });
        for (let i = 0; i < seconds * fps; i++) {
          if (failed) throw Error(failed);
          window.paint(i / fps);
          const frame = new VideoFrame(canvas, {
            timestamp: Math.round((i * 1e6) / fps),
            duration: Math.round(1e6 / fps),
          });
          encoder.encode(frame, { keyFrame: i % 60 === 0 });
          frame.close();
          if (encoder.encodeQueueSize > 12)
            await new Promise((resolve) =>
              encoder.addEventListener("dequeue", resolve, { once: true }),
            );
        }
        await encoder.flush();
        encoder.close();
        await Promise.all(writes);
      },
      { fps, seconds },
    );
    if (chunks.length !== fps * seconds)
      throw Error("Unexpected frame count " + chunks.length);
    const file = mux(chunks, width, height, fps);
    console.log(chunks.length, file.length);
    await page.route("http://localhost/demo.webm", (r) =>
      r.fulfill({ contentType: "video/webm", body: file }),
    );
    const proof = await page.evaluate(async () => {
      const v = document.createElement("video");
      v.src = URL.createObjectURL(await (await fetch("/demo.webm")).blob());
      v.muted = true;
      await v.play();
      v.pause();
      if (v.videoWidth !== 1600 || v.videoHeight !== 900 || v.duration !== 22)
        throw Error("Unexpected video metadata");
      const c = document.createElement("canvas");
      c.width = 1200;
      c.height = 1350;
      const ctx = c.getContext("2d");
      for (const [i, t] of [
        1, 3, 5.7, 8.7, 13.9, 15.9, 18.15, 21.5,
      ].entries()) {
        const seek = new Promise((ok) => (v.onseeked = ok));
        v.currentTime = t;
        await seek;
        if (Math.abs(v.currentTime - t) > 0.06) throw new Error("Seek failed");
        ctx.drawImage(v, (i % 2) * 600, Math.floor(i / 2) * 337.5, 600, 337.5);
      }
      return c.toDataURL("image/jpeg", 0.88);
    });
    await writeFile("public/demo.webm", file);
    console.log(proof);
  } else console.log(await page.evaluate(() => window.proof()));
} finally {
  await browser.close();
}
