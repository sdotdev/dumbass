#!/usr/bin/env node
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skills = (await readdir(path.join(root, "skills"), { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name);
const mappings = [
  ["protocol/schemas", "assets/schemas"],
  ["protocol/profiles", "assets/profiles"],
  ["protocol/personas", "assets/personas"],
];
const directFiles = [
  ["protocol/ux-principles.md", "references/ux-principles.md"],
  ["protocol/motion-and-interaction.md", "references/motion-and-interaction.md"],
  ["protocol/audit-protocol.md", "references/audit-protocol.md"],
  ["protocol/templates/report.md", "assets/report-template.md"],
  ["protocol/templates/remediation.md", "assets/remediation-template.md"],
];
const failures = [];
for (const skill of skills) {
  const comparisons = [...directFiles.map(([canonical, bundled]) => [canonical, `skills/${skill}/${bundled}`])];
  for (const [canonicalDir, bundledDir] of mappings) {
    for (const name of await readdir(path.join(root, canonicalDir))) comparisons.push([`${canonicalDir}/${name}`, `skills/${skill}/${bundledDir}/${name}`]);
  }
  for (const [canonical, skillBundled] of comparisons) {
    try {
      if (!Buffer.from(await readFile(path.join(root, canonical))).equals(Buffer.from(await readFile(path.join(root, skillBundled))))) failures.push(`${skillBundled} differs from ${canonical}`);
    } catch (error) { failures.push(`${skillBundled}: ${error.code ?? error.message}`); }
  }
}
if (failures.length) throw new Error(`Bundled contract drift:\n${failures.join("\n")}`);
console.log(`verified canonical contract copies across ${skills.length} skills`);
