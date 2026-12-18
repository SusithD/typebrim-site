# Typebrim

[Try the playground](https://susithd.github.io/typebrim-site/) · [Layout lab](https://susithd.github.io/typebrim-site/lab/) · [Support](https://susithd.github.io/typebrim-site/support/)

This repository contains the public website. The Chrome extension has its own private repository and release process.

## Local development

Use Node 24 and npm. Run `npm ci`, then `npm run dev` and open http://localhost:3000/typebrim-site/. Set NEXT_PUBLIC_BASE_PATH to an empty string for a root deployment. Keep the same value through build and test.

## Architecture

- Next.js App Router statically renders the four routes in src/app. The shell owns navigation, locally bundled Geist fonts and shared color tokens. Component styles use CSS Modules.
- src/components/playground holds the interactive preview, Radix preset selector and CSS generation. ResizeObserver and font readiness keep measurements current. Zoom scales only the drawing. The reported values use CSS pixels before scaling.
- src/components/Guide shares article structure across privacy and support. The lab keeps stable test IDs for the extension.
- scripts/export.mjs preserves the original .html URLs. public contains the finished video and poster. Rebuilding the website requires no private files.
- The film generator captures the real exported playground using Playwright. After building, run `node scripts/film.mjs` with a Chromium binary supporting WebCodecs. Rebuild after recording to include the new poster and film. The silent recording follows typing, resizing, previewing a wrap and copying the resulting CSS.

## Check and deploy

Install the test browser with `npx playwright install chromium` or set CHROMIUM to a compatible executable. Run `npm run check` to lint, typecheck, build and exercise the static export in Chromium. Tests cover the current routes and legacy aliases, keyboard input, sizing, layout overflow, video seeking and automated accessibility checks.

GitHub Pages serves the root of gh-pages. From a clean source commit run `git fetch origin`, `npm run check` and `node scripts/pages.mjs`. This prepares a local deployment commit containing only out/ and keeps source history separate. Inspect `git ls-tree gh-pages` before running `git push origin gh-pages`. Verify the live pages and demo after deployment.
