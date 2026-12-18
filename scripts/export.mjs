import { copyFile, writeFile } from "node:fs/promises";
for (const page of ["lab", "privacy", "support"])
  await copyFile("out/" + page + "/index.html", "out/" + page + ".html");
await writeFile("out/.nojekyll", "");
