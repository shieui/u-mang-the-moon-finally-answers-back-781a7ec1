// The Moon Finally Answers Back — make.fun bounty entry.
// Writes a single original Moon comeback line to /output/entry.txt.
// Pure Node.js standard library only: no network, no child processes,
// no external binaries. Deterministic: same text on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LINE =
  "I've heard four billion years of wishes, howls, and 2 a.m. promises — and not once has anyone asked how I'm doing. I'm fine, by the way. Just cratering.";

const OUTPUT_PATH = "/output/entry.txt";

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Dedicated validation: checks the line per character so no bad byte
// slips through a regex shortcut. Rules: 1-240 characters, a single
// line (no \n or \r), not only whitespace, and no control characters
// (U+0000-U+001F and U+007F). Returns nothing; fails hard on any breach.
function validate(line) {
  if (line.length < 1 || line.length > 240) {
    fail(`line must be 1–240 characters, got ${line.length}`);
  }
  let hasNonWhitespace = false;
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    if (code === 10 || code === 13) {
      fail("line must be a single line");
    }
    if (code < 32 || code === 127) {
      fail(`line contains a control character (U+${code.toString(16).padStart(4, "0")}) at position ${i}`);
    }
    if (!/\s/.test(line[i])) {
      hasNonWhitespace = true;
    }
  }
  if (!hasNonWhitespace) {
    fail("line must not be only whitespace");
  }
}

validate(LINE);

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, LINE, "utf8");

// Read back and verify byte-identical to what was written.
const readBack = readFileSync(OUTPUT_PATH, "utf8");
if (readBack !== LINE) {
  fail("verification failed: /output/entry.txt does not match the line");
}

console.log(`wrote ${LINE.length} characters to ${OUTPUT_PATH}`);
