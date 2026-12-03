// One Sentence, One Unpopular Truth.
// Writes a single brutally honest sentence to /output/entry.txt.
// No dependencies, no network access, fully deterministic.
const fs = require("node:fs");
const path = require("node:path");

const LINE =
  "Most friendships survive adulthood only because nobody ever says out loud that they ended years ago.";

function isSingleSentence(text) {
  if (typeof text !== "string") return false;
  if (text.length < 1 || text.length > 200) return false;
  if (text.trim() !== text) return false;
  if (text.trim().length === 0) return false;
  if (/[\r\n]/.test(text)) return false;
  // Exactly one sentence: exactly one sentence-ending mark in the whole
  // text, and it is the final character.
  const enders = text.match(/[.!?]/g) || [];
  if (enders.length !== 1) return false;
  if (!/\.$/.test(text)) return false;
  return true;
}

if (!isSingleSentence(LINE)) {
  throw new Error("entry line is not a single non-blank sentence of 1-200 characters");
}

const outDir = "/output";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "entry.txt"), LINE, "utf8");
