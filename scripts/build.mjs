import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { validateCatalog } from "../lib/catalog.js";

const root = new URL("../", import.meta.url);
const catalog = validateCatalog(JSON.parse(await readFile(new URL("data/catalog.json", root), "utf8")));
for (const resource of catalog.resources) {
  if (resource.contentPath) await readFile(new URL(resource.contentPath, root), "utf8");
}
const dist = new URL("dist/", root);
await mkdir(dist, { recursive: true });
await cp(new URL("site/", root), dist, { recursive: true });
for (const directory of ["lib", "data", "templates"]) {
  await cp(new URL(`${directory}/`, root), new URL(`${directory}/`, dist), { recursive: true });
}
await writeFile(new URL(".nojekyll", dist), "");
console.log(`Built static site: ${catalog.resources.length} resources, ${catalog.collections.length} collections -> dist/`);
