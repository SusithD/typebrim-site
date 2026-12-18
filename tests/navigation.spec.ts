import { test, expect } from "@playwright/test";

for (const width of [1440, 390]) {
  test(
    "Navigation stays styled without external CSS at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route("**/*.css", (route) => route.abort());
      const checkStyles = async () => {
        await expect(page.locator("body")).toHaveCSS(
          "background-color",
          "rgb(16, 17, 19)",
        );
        await expect(page.locator(".mast .shell")).toHaveCSS("display", "flex");
      };
      await page.goto("./");
      await checkStyles();
      for (const label of ["Layout lab", "Support", "Privacy", "Playground"]) {
        const footer = label === "Privacy";
        if (!footer && width < 800)
          await page.getByRole("button", { name: "Menu" }).click();
        await page
          .getByRole("navigation", { name: footer ? "Footer" : "Main" })
          .getByRole("link", { name: label, exact: true })
          .click();
        await checkStyles();
        if (label === "Layout lab")
          await expect(page.getByTestId("checkout")).toHaveCSS(
            "white-space",
            "nowrap",
          );
        if (label === "Playground")
          await expect(page.getByTestId("verdict")).toContainText("Clipped by");
      }
      await page.goBack();
      await checkStyles();
      for (const path of ["lab.html", "privacy.html", "support.html"]) {
        await page.goto(path);
        await checkStyles();
      }
    },
  );
}
