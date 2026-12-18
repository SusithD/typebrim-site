import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [1440, 390, 320]) {
  test("Responsive playground " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 970 });
    await page.goto("./");
    const verdict = page.getByTestId("verdict");
    await expect(verdict).toContainText("Clipped by");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "test-results/home-" + width + ".png" });
    const text = page.getByTestId("measured-text");
    expect(
      await text.evaluate((n) => n.scrollWidth - n.clientWidth),
    ).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Preview wrap" }).click();
    await expect(verdict).toHaveText("Text fits");
    await page.getByRole("button", { name: "View CSS" }).click();
    await expect(page.locator("pre")).toContainText("overflow-wrap: anywhere");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Reset" }).click();
    await page.getByRole("combobox").focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("option", { name: "Checkout label" }),
    ).toBeFocused();
    await page.keyboard.press("End");
    await expect(
      page.getByRole("option", { name: "Short label" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(verdict).toHaveText("Text fits");
    await page.getByLabel("Label text", { exact: true }).fill("A".repeat(80));
    await expect(verdict).toContainText("Clipped by");
    await page.getByRole("slider").press("End");
    await page.getByRole("button", { name: "Heading", exact: true }).click();
    await expect(page.getByRole("slider")).toHaveValue("400");
    await expect(
      page.getByRole("button", { name: "Heading", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Reset" }).click();
    if (width < 800) await page.getByRole("button", { name: "Menu" }).click();
    await page
      .getByRole("navigation", { name: "Main" })
      .getByText("Layout lab")
      .click();
    await expect(page.getByTestId("checkout")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
for (const path of [
  "./",
  "lab/",
  "privacy/",
  "support/",
  "privacy.html",
  "lab.html",
  "support.html",
]) {
  test("Published route " + path, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (!path.endsWith(".html")) {
      const result = await new AxeBuilder({ page }).analyze();
      expect(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
    }
    if (path.startsWith("lab")) {
      expect(await page.locator("[data-testid]").count()).toBe(5);
      await page.getByRole("switch").check();
      await expect(page.getByTestId("checkout")).toHaveCSS(
        "white-space",
        "normal",
      );
    }
    expect(errors).toEqual([]);
  });
}

test("Play the walkthrough and seek across four scenes", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Watch demo" }).click();
  await page.getByRole("button", { name: "Play Typebrim walkthrough" }).click();
  const video = page.locator("video");
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
    .toBeGreaterThan(0);
  const metadata = await video.evaluate(async (element) => {
    const v = element as HTMLVideoElement;
    v.pause();
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 450;
    const ctx = canvas.getContext("2d")!;
    for (const [i, t] of [2, 7, 13, 19].entries()) {
      await new Promise<void>((resolve) => {
        v.onseeked = () => resolve();
        v.currentTime = t;
      });
      if (Math.abs(v.currentTime - t) > 0.1)
        throw Error("Seek failed " + v.currentTime);
      ctx.drawImage(v, (i % 2) * 400, Math.floor(i / 2) * 225, 400, 225);
    }
    return {
      duration: v.duration,
      width: v.videoWidth,
      height: v.videoHeight,
      proof: canvas.toDataURL(),
    };
  });
  expect(metadata.duration).toBeCloseTo(22, 1);
  expect(metadata.width).toBe(1600);
  expect(metadata.height).toBe(900);
  const { writeFile } = await import("node:fs/promises");
  await writeFile(
    "test-results/video.png",
    Buffer.from(metadata.proof.split(",")[1], "base64"),
  );
});
test("Unbroken text remains readable when wrapped at minimum width", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("slider").press("Home");
  await page.getByRole("button", { name: "Heading", exact: true }).click();
  await page.getByLabel("Label text", { exact: true }).fill("W".repeat(100));
  await page.getByRole("button", { name: "Preview wrap" }).click();
  await expect(page.getByTestId("verdict")).toHaveText("Text fits");
  const text = page.getByTestId("measured-text");
  expect(
    await text.evaluate(
      (n) => n.scrollHeight <= n.clientHeight && n.scrollWidth <= n.clientWidth,
    ),
  ).toBe(true);
});

test("Width handle, exact entry and keyboard produce consistent measurements", async ({
  page,
}) => {
  await page.goto("./");
  const field = page.getByRole("spinbutton", { name: "Exact width" });
  const handle = page.getByTestId("width-handle");
  const rect = await handle.boundingBox();
  if (!rect) throw Error("Missing resize handle");
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    rect.x + rect.width / 2 + 130,
    rect.y + rect.height / 2,
    { steps: 10 },
  );
  await page.mouse.up();
  await expect(page.getByTestId("verdict")).toHaveText("Text fits");
  await field.fill("220");
  await field.press("Enter");
  await expect(page.getByRole("slider")).toHaveValue("220");
  await page.getByRole("slider").press("ArrowRight");
  await expect(field).toHaveValue("221");
  await field.fill("999");
  await field.blur();
  await expect(field).toHaveValue("400");
  await page.getByRole("button", { name: /German compound/ }).click();
  await expect(page.getByLabel("Label text", { exact: true })).toHaveValue(
    "Benachrichtigungseinstellungen speichern",
  );
  await expect(page.getByLabel("Label text", { exact: true })).toBeFocused();
  await page.getByLabel("Font size").fill("30");
  await page.getByLabel("Font weight").fill("500");
  await page.getByLabel("Side padding").fill("12");
  await page.getByRole("button", { name: "View CSS" }).click();
  await expect(page.locator("pre")).toContainText("padding-inline: 12px");
  await expect(page.locator("pre")).toContainText("500 30px");
});

test("Desktop inspector and CSS dialog are accessible", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByTestId("verdict")).toContainText("Clipped");
  for (const view of ["main", "dialog"]) {
    if (view === "dialog")
      await page.getByRole("button", { name: "View CSS" }).click();
    const result = await new AxeBuilder({ page }).analyze();
    expect(
      result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([]);
  }
});
