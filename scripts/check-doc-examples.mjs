import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const files = readdirSync(resolve(root, "guides"))
  .filter((file) => file.endsWith(".md") && file !== "README.md")
  .map((file) => `guides/${file}`);
const temp = mkdtempSync(join(tmpdir(), "voltmind-doc-examples-"));
const failures = [];
let checked = 0;

try {
  for (const file of files) {
    const markdown = readFileSync(resolve(root, file), "utf8");
    const blocks = [...markdown.matchAll(/```js\s*\n([\s\S]*?)\n```/g)];
    for (let index = 0; index < blocks.length; index++) {
      const path = join(temp, `example-${checked}.mjs`);
      writeFileSync(path, blocks[index][1]);
      const result = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
      if (result.status !== 0) {
        failures.push(`${file} JavaScript example ${index + 1}:\n${result.stderr || result.stdout}`);
      }
      checked++;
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
  console.log(`Documentation JavaScript examples passed syntax checks (${checked} blocks across ${files.length} guides).`);
}
