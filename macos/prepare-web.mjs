import { createHash } from "node:crypto";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";

const directory = process.argv[2];
const read = (path) => readFile(join(directory, path));
const save = (path, contents) => writeFile(join(directory, path), contents);
const sample = JSON.parse(await read("sample/manifest.json"));
const snapshot = JSON.parse(await read("snapshot.json"));
snapshot.demo_input_sha256 = Object.fromEntries(await Promise.all(sample.files.map(async ({ name }) => {
  if (basename(name) !== name) throw new Error("Invalid bundled sample filename.");
  return [name, createHash("sha256").update(await read(join("sample", name))).digest("hex")];
})));
await save("snapshot.json", JSON.stringify(snapshot));

const index = (await read("index.html")).toString();
const at = index.indexOf('<script type="module"');
if (at < 0 || !index.slice(at).includes('src="./assets/')) {
  throw new Error("Missing relative Gatherly module entry.");
}
await Promise.all([
  save("index.html", index.slice(0, at) + '<link rel="stylesheet" href="./demo.css"><script src="./demo.js"></script>' + index.slice(at)),
  copyFile(new URL("./Web/demo.cjs", import.meta.url), join(directory, "demo.js")),
  copyFile(new URL("./Web/demo.css", import.meta.url), join(directory, "demo.css")),
]);
