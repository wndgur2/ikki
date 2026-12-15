import { execFileSync } from "node:child_process";
import { readFileSync, lstatSync } from "node:fs";
import { isUtf8 } from "node:buffer";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
const sizes = [];
for (const path of files) {
  if (!lstatSync(path).isFile()) continue;
  const bytes = readFileSync(path);
  if (bytes.includes(0) || !isUtf8(bytes)) continue;
  const text = bytes.toString().replace(/\r\n?/g, "\n");
  const lines = text ? text.replace(/\n$/, "").split("\n").length : 0;
  sizes.push({ path, lines, characters: [...text].length });
  if (lines > 1000) {
    console.error(`${path}: ${lines} lines (limit 1000). Split by responsibility.`);
    process.exitCode = 1;
  }
}
console.log(`${sizes.length} tracked text files. Largest by line count:`);
console.table(sizes.sort((a, b) => b.lines - a.lines).slice(0, 10));
