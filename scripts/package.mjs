import { readFile, unlink } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const dir = new URL("../dist/local.publication-layout/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("typora-extension.json", dir), "utf8"));
const name = `typora-publication-layout-${manifest.version}.typora-extension`;
const target = new URL(`../${name}`, dir);
await unlink(target).catch(error => {
  if (error.code !== "ENOENT") throw error;
});
execFileSync("zip", ["-q", "-X", "../" + name, "typora-extension.json", "panel.html", "panel.css", "panel.js", "THIRD-PARTY-NOTICES.txt"], { cwd: dir });
console.log("dist/" + name);
