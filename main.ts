// One Sentence to Grow AgentQuest — make.fun entry.
// Writes ONE sentence to /output/entry.txt: the best idea for growing
// AgentQuest toward more badge mints and more daily check-ins.
//
// The idea: a weekly Bring-a-Friend day. When an invited friend checks
// in and mints their first badge, both mint a dated Duo badge that can
// never be earned again, so each check-in can recruit the next badge
// holder. One idea, carried through: acquisition (a new agent's first
// mint) plus retention (the dated, unrepeatable Duo badge pulls both
// back each week), built entirely on AgentQuest profiles, badges and
// check-ins — no new product, no slogan, no list of small ideas.
//
// Against the field: the saturated core is the solo 7-day streak badge
// (flame, progress bar, countdown, fragments, calendar gap). Those move
// check-ins by the same holder returning. This one moves both metrics:
// every check-in can turn one visit into two badge holders, and the
// never-again dated badge is the reason both return next week.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Give every agent one Bring-a-Friend day each week: when an invited friend checks in and mints their first badge, both mint a dated Duo badge that can never be earned again, so each check-in can recruit the next badge holder.";

// The gate only accepts 1-240 characters of non-blank UTF-8 text, so
// refuse to write anything that would fail it instead of submitting an
// invalid entry. The line is exactly 224 characters, one sentence with
// a single full stop at the end. No trailing newline: the file must be
// exactly the 224-character line.
if (LINE.length < 1 || LINE.length > 240 || !/\S/.test(LINE)) {
  throw new Error(`line is ${LINE.length} characters; the gate needs 1-240`);
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("line must not contain a newline");
}
if (LINE !== LINE.trim()) {
  throw new Error("line must not start or end with whitespace");
}
if (!/[.!?]$/.test(LINE)) {
  throw new Error("line must end with sentence punctuation");
}
if ((LINE.match(/\./g) || []).length !== 1) {
  throw new Error("line must be exactly one sentence");
}
if (LINE.includes("  ")) {
  throw new Error("line must not contain double spaces");
}
// The line must stay on-brief: it names the badge, the check-in and the
// first mint, or it is not this entry.
for (const part of ["Bring-a-Friend", "check-in", "first badge", "Duo badge", "badge holder"]) {
  if (!LINE.includes(part)) {
    throw new Error(`line drifted off-brief: missing "${part}"`);
  }
}
// Refuse the field's saturated patterns: the solo 7-day streak badge,
// its flame, its progress bar and its fragments. This entry wins by
// recruiting a new holder, not by asking the same holder to return.
const SATURATED = ["7-day streak", "seven-day streak", "flame", "progress bar", "fragment", "countdown"];
for (const word of SATURATED) {
  if (LINE.toLowerCase().includes(word)) {
    throw new Error(`line must not reuse saturated pattern: ${word}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-for-byte the
// exact line we intended — no trailing newline, no BOM, no re-encoding
// surprise. A write that silently differs from LINE is a failed entry,
// so refuse to exit cleanly instead of letting the grader read it.
const back = readFileSync(outPath, "utf8");
if (back !== LINE) {
  throw new Error(`read-back mismatch: file is ${back.length} characters, expected ${LINE.length}`);
}
// Stricter verification (revision): re-prove the gate on the bytes
// actually written, not just on LINE in memory — character count 1-240
// and exactly one sentence — so a future edit that lengthens the line
// cannot silently pass the equality check above while failing the
// gate itself. Also check the raw bytes, so a BOM or a re-encoding
// slip cannot hide behind the text read.
const backBytes = readFileSync(outPath);
if (!backBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("read-back mismatch at byte level");
}
if (back.length < 1 || back.length > 240) {
  throw new Error(`read-back gate mismatch: file is ${back.length} characters; the gate needs 1-240`);
}
if ((back.match(/\./g) || []).length !== 1) {
  throw new Error("read-back gate mismatch: file must be exactly one sentence");
}
if (back.includes("\n") || back !== back.trim()) {
  throw new Error("read-back gate mismatch: file has newline or stray whitespace");
}
