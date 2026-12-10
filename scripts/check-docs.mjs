import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";

const root = process.cwd();
const guideDir = resolve(root, "guides");
const guideFiles = readdirSync(guideDir)
  .filter((name) => name.endsWith(".md"))
  .map((name) => `guides/${name}`);

const index = readFileSync(resolve(root, "index.html"), "utf8");
const readme = readFileSync(resolve(root, "README.md"), "utf8");
const guideIndex = readFileSync(resolve(root, "guides/README.md"), "utf8");
const failures = [];

for (const file of guideFiles) {
  if (file === "guides/README.md") continue;
  const encodedPath = file.replaceAll(sep, "/");
  if (!index.includes(`/blob/main/${encodedPath}`)) {
    failures.push(`Website is missing a link to ${encodedPath}`);
  }
  if (!readme.includes(`(${encodedPath})`)) {
    failures.push(`README.md is missing a link to ${encodedPath}`);
  }
  if (!guideIndex.includes(`(${encodedPath.split("/").at(-1)})`)) {
    failures.push(`guides/README.md is missing a link to ${encodedPath}`);
  }
}

const markdownFiles = [
  resolve(root, "README.md"),
  resolve(root, "CONTRIBUTING.md"),
  resolve(root, "CODE_OF_CONDUCT.md"),
  resolve(root, "ROADMAP.md"),
  ...guideFiles.map((file) => resolve(root, file)),
];

for (const file of markdownFiles) {
  const source = readFileSync(file, "utf8");
  const pattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of source.matchAll(pattern)) {
    const raw = match[1].trim().split(/\s+/)[0];
    if (!raw || /^(?:https?:|mailto:|#|data:)/i.test(raw)) continue;
    const localPath = decodeURIComponent(raw.split("#")[0].split("?")[0]);
    if (!localPath) continue;
    const target = resolve(dirname(file), localPath);
    if (!target.startsWith(root + sep) && target !== root) {
      failures.push(`Unsafe local link in ${file}: ${raw}`);
      continue;
    }
    if (!existsSync(target)) {
      failures.push(`Broken local link in ${file}: ${raw}`);
    }
  }
}

if (failures.length) {
  console.error("Documentation checks failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Documentation checks passed: ${guideFiles.length - 1} guides are indexed in the website and both documentation indexes; local links resolve.`);
}
