import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const files = [
  "guides/account-creation.md",
  "guides/asset-issuance.md",
];
const temp = mkdtempSync(join(tmpdir(), "voltmind-doc-examples-"));
const failures = [];

try {
  for (const file of files) {
    const markdown = readFileSync(resolve(root, file), "utf8");
    const blocks = [...markdown.matchAll(/```js\s*\n([\s\S]*?)\n```/g)];
    if (!blocks.length) failures.push(`${file}: no JavaScript examples found`);
    for (let index = 0; index < blocks.length; index++) {
      const path = join(temp, `example-${index}.mjs`);
      writeFileSync(path, blocks[index][1]);
      const result = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
      if (result.status !== 0) {
        failures.push(`${file} JavaScript example ${index + 1}:\n${result.stderr || result.stdout}`);
      }
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length) {
  console.error("Documentation example checks failed:");
  for (const failure of failures) console.error(failure);
  process.exitCode = 1;
} else {
  console.log("Documentation JavaScript examples passed syntax checks.");
}
