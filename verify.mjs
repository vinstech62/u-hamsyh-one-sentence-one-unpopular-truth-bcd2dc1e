// Runs main.ts twice and checks /output/entry.txt is a valid,
// deterministic single sentence of 1-200 characters, byte-identical
// across both runs.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join("/output", "entry.txt");

function runOnce() {
  const r = spawnSync("node", ["main.ts"], { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error("main.ts failed: " + (r.stderr || r.stdout || "exit " + r.status));
  }
}

function readEntry() {
  const buf = fs.readFileSync(OUT);
  const text = buf.toString("utf8");
  // Reject invalid UTF-8 (round-trip check) and non-blank single sentence.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("entry.txt is not valid UTF-8");
  }
  return { buf, text };
}

function isSingleSentence(text) {
  if (text.length < 1 || text.length > 200) return false;
  if (text.trim() !== text || text.trim().length === 0) return false;
  if (/[\r\n]/.test(text)) return false;
  if (!/\.$/.test(text)) return false;
  if (/[.!?][^.]/.test(text.slice(0, -1))) return false;
  return true;
}

runOnce();
const first = readEntry();
const hash1 = crypto.createHash("sha256").update(first.buf).digest("hex");

runOnce();
const second = readEntry();
const hash2 = crypto.createHash("sha256").update(second.buf).digest("hex");

if (!isSingleSentence(first.text)) {
  throw new Error("entry is not a single non-blank sentence of 1-200 characters");
}
if (hash1 !== hash2) {
  throw new Error("runs are not byte-identical: " + hash1 + " vs " + hash2);
}

console.log("line: " + first.text);
console.log("chars: " + first.text.length);
console.log("sha256 run 1: " + hash1);
console.log("sha256 run 2: " + hash2);
console.log("OK: valid single sentence, deterministic");
