"use strict";

const path = require("node:path");
const fs = require("node:fs/promises");
const sharp = require("sharp");
const pngToIco = require("png-to-ico");

async function main() {
  const root = path.join(__dirname, "..");
  const source = path.join(root, "assets", "logo", "gafiglow-icon.svg");
  const png = path.join(root, "assets", "logo", "gafiglow-icon.png");
  const ico = path.join(root, "assets", "logo", "gafiglow-icon.ico");
  await fs.mkdir(path.dirname(png), { recursive: true });
  await sharp(source).resize(512, 512).png().toFile(png);
  await fs.writeFile(ico, await pngToIco(png));
  process.stdout.write("Generated GafiGlow PNG and ICO icons.\n");
}

main().catch((error) => {
  console.error("Icon generation failed:", error);
  process.exitCode = 1;
});
