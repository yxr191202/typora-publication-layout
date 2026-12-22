import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const packageDir = new URL("../dist/local.publication-layout/", import.meta.url);
await mkdir(packageDir, { recursive: true });
await cp(new URL("../extension/", import.meta.url), packageDir, { recursive: true });
await build({
  entryPoints: ["src/panel.js"],
  outfile: fileURLToPath(new URL("panel.js", packageDir)),
  bundle: true,
  target: "safari16",
  legalComments: "eof",
});

const packages = ["markdown-it", "markdown-it-footnote", "argparse", "entities", "linkify-it", "mdurl", "punycode.js", "uc.micro"];
const notices = [];
for (const name of packages) {
  const folder = new URL(`../node_modules/${name}/`, import.meta.url);
  for (const license of ["LICENSE", "LICENSE-MIT", "LICENSE-MIT.txt", "LICENSE.txt", "LICENSE.md"]) {
    try {
      notices.push(`${name}\n\n${await readFile(new URL(license, folder), "utf8")}`);
      break;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      if (license === "LICENSE.md") throw new Error(`License not found for ${name}`);
    }
  }
}
await writeFile(new URL("THIRD-PARTY-NOTICES.txt", packageDir), notices.join("\n\n"));
