import { resolve, sep } from "node:path";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/typebrim-site";
const origin = "http://localhost:7484";
const root = resolve("out");
const screen = { w: 1280, h: 900 };
const center = (box) => [box.x + box.width / 2, box.y + box.height / 2];
async function rect(locator) {
  const r = await locator.boundingBox();
  if (!r) throw Error("Missing control " + locator);
  return r;
}
export async function record(browser) {
  const p = await browser.newPage({
    viewport: { width: screen.w, height: screen.h },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    reducedMotion: "reduce",
    locale: "en-US",
    permissions: ["clipboard-write"],
  });
  await p.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !url.pathname.startsWith(base + "/"))
      return route.abort();
    const path = resolve(
      root,
      decodeURIComponent(url.pathname.slice(base.length + 1)) +
        (url.pathname.endsWith("/") ? "index.html" : ""),
    );
    if (!path.startsWith(root + sep) || path.endsWith(".webm"))
      return route.abort();
    try {
      await route.fulfill({ path });
    } catch {
      await route.abort();
    }
  });
  await p.goto(origin + base + "/", { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  p.setDefaultTimeout(4500);
  const button = (name) => p.getByRole("button", { name, exact: true });
  const words = p.locator("#words"),
    range = p.locator("#width");
  const playground = p.locator('[aria-label="Text playground"]');
  const measured = p.getByTestId("measured-text");
  const preview = p.locator('[aria-label="Live preview"]');
  const verdict = p.getByTestId("verdict");
  const wrap = button("Preview wrap");
  const code = button("View CSS");
  const frames = [],
    clicks = [],
    camera = [],
    moves = [];
  const snap = async (t) => {
    const source = (
      await p.screenshot({ type: "png", caret: "hide", animations: "disabled" })
    ).toString("base64");
    frames.push({ t, source });
  };
  const move = async (t, ...xy) => {
    moves.push([t, ...xy]);
    await p.mouse.move(...xy);
  };
  const click = async (t, xy) => {
    await move(t, ...xy);
    clicks.push(t);
    await p.mouse.click(...xy);
    await snap(t);
  };
  const pan = (t, xy, width) => camera.push([t, ...xy, width]);
  const bounds = await rect(playground);
  const stage = await rect(preview),
    label = await rect(measured);
  const edit = await rect(words),
    slider = await rect(range),
    fix = await rect(wrap),
    css = await rect(code);
  console.log({ bounds, stage, label, edit, slider, fix, css });
  const initial = [screen.w / 2, (screen.w * 9) / 32, screen.w];
  const cover = [...center(stage), stage.width * 0.645];
  const wide = [screen.w / 2, center(stage)[1]];
  await snap(0);
  pan(0, initial.slice(0, 2), initial[2]);
  pan(0.8, initial.slice(0, 2), initial[2]);
  const editor = [...center(edit)];
  pan(2.5, [editor[0], editor[1] + 23], 401);
  pan(4.75, [editor[0], editor[1] + 23], 401);
  await move(0, stage.x + stage.width * 0.5, stage.y + stage.height * 0.83);
  await move(0.85, stage.x + stage.width * 0.5, stage.y + stage.height * 0.83);
  const insertion = [editor[0] - 26, editor[1]];
  await click(2.23, insertion);
  await words.selectText();
  await snap(2.43);
  await move(2.6, ...insertion);
  await move(3.3, edit.x + edit.width - 10, edit.y + edit.height + 12);
  let time = 2.75;
  for (const [i, letter] of Array.from("Confirm your payment").entries()) {
    await p.keyboard.insertText(letter);
    await snap(time);
    time += [0.087, 0.097, 0.081, 0.155, 0.09][i % 5];
  }
  const sliderX = (value) =>
    slider.x + 7 + ((slider.width - 14) * (value - 120)) / 280;
  const sliderY = slider.y + slider.height / 2;
  const start = Number(await range.inputValue());
  pan(6.24, wide, bounds.width + 58);
  pan(10.2, wide, bounds.width + 58);
  await move(4.98, edit.x + edit.width - 10, edit.y + edit.height + 12);
  await move(5.94, sliderX(start), sliderY);
  clicks.push(6.05);
  await p.mouse.down();
  async function drag(begin, end, a, b) {
    const n = Math.round((end - begin) * 30);
    let last;
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        f = k * k * (3 - 2 * k);
      const value = Math.round(a + (b - a) * f);
      const t = begin + (end - begin) * k;
      await move(t, sliderX(value), sliderY);
      if (value !== last) await snap(t);
      last = value;
    }
  }
  await drag(6.13, 7.33, start, 319);
  if (!(await verdict.innerText()).includes("fits"))
    throw Error("Widening did not fit");
  await drag(8.12, 9.65, 319, 184);
  await p.mouse.up();
  await snap(9.72);
  if (!(await verdict.innerText()).includes("Clipped"))
    throw Error("No clipping after resize");
  await move(10.08, sliderX(184), sliderY);
  pan(11.86, center(stage), stage.width - 2);
  await move(11.77, ...center(fix));
  await snap(11.77);
  await click(12.12, center(fix));
  if (!(await verdict.innerText()).includes("fits")) throw Error("Wrap failed");
  await move(12.45, ...center(fix));
  await move(13.14, fix.x + fix.width + 12, fix.y + fix.height + 12);
  pan(13.6, center(stage), stage.width - 2);
  await move(13.83, fix.x + fix.width + 12, fix.y + fix.height + 12);
  pan(15.28, wide, bounds.width + 58);
  await move(15.56, ...center(css));
  await snap(15.56);
  await click(15.95, center(css));
  const modal = await rect(p.getByRole("dialog"));
  const copy = await rect(button("Copy CSS"));
  const modalWidth = Math.max(modal.width + 70, modal.height * 1.98);
  pan(15.91, wide, bounds.width + 58);
  pan(17.21, center(modal), modalWidth);
  await move(16.48, ...center(css));
  await move(17.79, copy.x + copy.width + 18, copy.y - 83);
  await move(18.37, copy.x + copy.width + 18, copy.y - 83);
  await move(19.19, ...center(copy));
  await snap(19.19);
  await click(19.48, center(copy));
  await button("Copied").waitFor();
  await snap(19.63);
  await move(19.84, ...center(copy));
  await move(20.5, copy.x + copy.width + 12, copy.y + copy.height + 19);
  pan(20.9, center(modal), modalWidth);
  pan(22, center(modal), modalWidth + 64);
  await p.close();
  return { frames, moves, clicks, camera, cover, screen };
}
