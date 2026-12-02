import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(path.join(root, file), "utf8");
const tableIds = (markdown) => [...markdown.matchAll(/^\| `([a-z-]+)` \|/gm)].map((match) => match[1]);

async function principleEnum(file) {
  const match = (await read(file)).match(/"enum": \[("information-scent"[^\]]+)\]/);
  assert.ok(match, `${file}: principle enum not found`);
  return match[1].split(",").map((id) => id.trim().replaceAll('"', ""));
}

test("principle IDs match across the principles table and both schemas", async () => {
  const documented = tableIds(await read("protocol/ux-principles.md")).sort();
  assert.ok(documented.includes("visual-stability"), "new principle IDs must be documented");
  assert.deepEqual((await principleEnum("protocol/schemas/findings.schema.json")).sort(), documented);
  assert.deepEqual((await principleEnum("protocol/schemas/coverage.schema.json")).sort(), documented);
});

test("motion and interaction lens covers 39 checks with valid classes and principle IDs", async () => {
  const principles = new Set(tableIds(await read("protocol/ux-principles.md")));
  const classes = new Set(["S", "F", "T", "E", "P"]);
  const mixedSection = "cognitive-load, information-scent, and progressive-disclosure-and-efficiency";
  let checks = 0;
  let section = "";
  for (const line of (await read("protocol/motion-and-interaction.md")).split("\n")) {
    const heading = line.match(/^## (.+)$/);
    if (heading) { section = heading[1]; continue; }
    if (!line.startsWith("| ") || /^\| (Check|---)/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (section.startsWith("Polish")) { checks += 1; continue; }
    if (!principles.has(section) && section !== mixedSection) continue;
    checks += 1;
    const found = [...cells[2].matchAll(/`([A-Z])`/g)].map((match) => match[1]);
    assert.ok(found.length > 0 && found.every((id) => classes.has(id)), `${cells[0]}: missing or invalid evidence class`);
    if (section === mixedSection) assert.ok(principles.has(cells[3].replaceAll("`", "")), `${cells[0]}: unknown principle ${cells[3]}`);
  }
  assert.equal(checks, 39);
});
