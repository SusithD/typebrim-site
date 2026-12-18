import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
if (git("status", "--porcelain"))
  throw Error("Commit source changes before publishing");
for (const name of [
  "index.html",
  ".nojekyll",
  "lab.html",
  "support.html",
  "privacy.html",
  "demo.webm",
  "poster.webp",
])
  if (!existsSync(join("out", name)))
    throw Error("Missing export file " + name);
const temp = mkdtempSync(join(tmpdir(), "typebrim-pages-"));
try {
  const cwd = resolve("out");
  const env = {
    ...process.env,
    GIT_DIR: git("rev-parse", "--absolute-git-dir"),
    GIT_WORK_TREE: cwd,
    GIT_INDEX_FILE: join(temp, "index"),
  };
  const stage = (...args) =>
    execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();
  stage("read-tree", "--empty");
  stage("add", "--force", "--", ".");
  const parent = git("branch", "-r", "--list", "origin/gh-pages");
  const manifest = "_next/build-assets.json";
  const assets = new Set(stage("ls-files", "--", "_next/static").split("\n"));
  const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], {
    input: JSON.stringify([...assets]),
    encoding: "utf8",
  }).trim();
  stage("update-index", "--add", "--cacheinfo", "100644", blob, manifest);
  if (parent) {
    for (const revision of git("rev-list", "-3", parent).split("\n")) {
      const files = git(
        "ls-tree",
        "-r",
        "--name-only",
        revision,
        "--",
        "_next",
      ).split("\n");
      const previous = files.includes(manifest)
        ? JSON.parse(git("show", revision + ":" + manifest))
        : files;
      for (const path of previous) {
        if (
          assets.has(path) ||
          !/^_next\/static\/[\w/-]+[\w.-]*\.(css|js|woff2)$/.test(path)
        )
          continue;
        stage(
          "update-index",
          "--add",
          "--cacheinfo",
          "100644",
          git("rev-parse", revision + ":" + path),
          path,
        );
        assets.add(path);
      }
    }
  }
  const tree = stage("write-tree");
  const sha = git(
    "commit-tree",
    tree,
    ...(parent ? ["-p", parent] : []),
    "-m",
    "Publish Typebrim site from " + git("rev-parse", "--short", "HEAD"),
  );
  git("update-ref", "refs/heads/gh-pages", sha);
  console.log("Prepared gh-pages", sha);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
