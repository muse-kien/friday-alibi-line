// Friday Afternoon Alibi — one-line entry for make.fun.
// Writes a single 155-character alibi to /output/entry.txt.
// Gate: UTF-8 text, 1-160 chars, one line, no trailing newline.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_LINE =
  "I have to log off at 2:17 p.m. because my neighbor's 40-pound tortoise cornered our UPS driver, and I'm the only person on Elm Street with romaine lettuce.";

function validateOutput(outPath, expected) {
  const back = readFileSync(outPath, "utf8");
  if (back !== expected) {
    throw new Error("output does not match the entry line byte-for-byte");
  }
  return createHash("sha256").update(back, "utf8").digest("hex");
}

function resolveOutputDir() {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override && override.trim() !== "") return override;
  return "/output";
}

function validateLine(line) {
  if (typeof line !== "string" || line.length === 0) {
    throw new Error("entry line must be a non-empty string");
  }
  if (line.length > 160) {
    throw new Error(`entry line is ${line.length} chars, over the 160-char gate`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
}

const outDir = resolveOutputDir();
mkdirSync(outDir, { recursive: true });

const line = ENTRY_LINE;
validateLine(line);

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, line, "utf8");
const sha256 = validateOutput(outPath, line);
console.log(`wrote ${outPath} (${line.length} chars, sha256 ${sha256})`);
