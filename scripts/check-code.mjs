import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0");
for (const file of files) {
  if (/\.[cm]?js$/.test(file)) execFileSync(process.execPath, ["--check", file]);
  if (file.endsWith(".css")) execFileSync("lightningcss", [file], { stdio: ["ignore", "ignore", "inherit"] });
  if (file.endsWith(".json")) {
    try { JSON.parse(readFileSync(file, "utf8")); }
    catch (e) { throw new Error(file + ": " + e.message); }
  }
}
