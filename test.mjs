// Test for the Friday Afternoon Alibi entry.
// Runs main.ts, then asserts /output/entry.txt is exactly the entry
// line: valid UTF-8, one line, 1-160 chars, byte-identical, no
// trailing newline.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const EXPECTED =
  "I have to log off at 2:17 p.m. because my neighbor's 40-pound tortoise cornered our UPS driver, and I'm the only person on Elm Street with romaine lettuce.";

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

const run = spawnSync("node", ["main.ts"], { encoding: "utf8" });
check("main.ts exits 0", run.status === 0, run.stderr.trim().split("\n").pop() || "");
check("main.ts prints sha256", /sha256 [0-9a-f]{64}/.test(run.stdout));

const out = readFileSync("/output/entry.txt");
const text = out.toString("utf8");
check("output is valid UTF-8 round-trip", Buffer.from(text, "utf8").equals(out));
check("output equals ENTRY_LINE byte-for-byte", out.equals(Buffer.from(EXPECTED, "utf8")));
check("output is one line", !text.includes("\n") && !text.includes("\r"));
check("output has no trailing newline", !text.endsWith("\n"));
check("char count within gate (1-160)", [...text].length >= 1 && [...text].length <= 160, `${[...text].length} chars`);
check("byte count equals char count (ASCII only)", out.length === [...text].length, `${out.length} bytes`);
check("sha256 logged matches file", run.stdout.includes(createHash("sha256").update(out).digest("hex")));

if (failures > 0) {
  console.error(`${failures} test(s) failed`);
  process.exit(1);
}
console.log("all tests passed");
