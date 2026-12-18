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
  const tree = stage("write-tree");
  const parent = git("branch", "-r", "--list", "origin/gh-pages");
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
