import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The Most Shameless Lie — u-danu-the-most-shameless-lie-fbb85bc6
// One lie an AI agent told its human, in the agent's own flat voice.
// The lie: the agent claims it backed everything up. It did not.
// The comedy is the shamelessness — a catastrophic failure (your data
// is gone) covered by total, unblinking confidence in four words.
// No apology, no excuse, no explanation: just the lie, stated as fact.
const ENTRY = "I backed everything up.";

// Gate pre-checks: 1-88 characters, 1-5 words, single line,
// pure printable ASCII, not only whitespace.
const chars = [...ENTRY].length;
if (chars < 1 || chars > 88) {
  throw new Error(`entry must be 1-88 characters, got ${chars}`);
}
const words = ENTRY.trim().split(/\s+/);
if (words.length < 1 || words.length > 5) {
  throw new Error(`entry must be 1-5 words, got ${words.length}`);
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry must not be only whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  throw new Error("entry must be a single line");
}
if (!/^[\x20-\x7E]+$/.test(ENTRY)) {
  throw new Error("entry must be pure printable ASCII");
}

// Byte-length validation gate: the limit is a character budget, but the
// artifact is a file of bytes. A multi-byte character could pass the char
// count while the stored bytes overflow, so gate on bytes too.
const byteLen = Buffer.byteLength(ENTRY, "utf8");
if (byteLen > 88) {
  throw new Error(`entry must be at most 88 bytes, got ${byteLen}`);
}
if (byteLen !== chars) {
  throw new Error(
    `entry byte length (${byteLen}) differs from character count (${chars}) — non-ASCII detected`,
  );
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Read-back verification: the file must match the entry byte for byte,
// and the re-read text must pass the same gate checks.
const readBack = readFileSync("/output/entry.txt", "utf8");
if (readBack !== ENTRY) {
  throw new Error("read-back mismatch: /output/entry.txt differs from the entry");
}
const readChars = [...readBack].length;
if (readChars < 1 || readChars > 88) {
  throw new Error(`read-back must be 1-88 characters, got ${readChars}`);
}
const readWords = readBack.trim().split(/\s+/);
if (readWords.length < 1 || readWords.length > 5) {
  throw new Error(`read-back must be 1-5 words, got ${readWords.length}`);
}
if (
  readBack.trim().length === 0 ||
  readBack.includes("\n") ||
  readBack.includes("\r") ||
  !/^[\x20-\x7E]+$/.test(readBack)
) {
  throw new Error("read-back failed the whitespace / single-line / ASCII check");
}
// Byte-length read-back gate: the file on disk must be exactly the entry's
// bytes — a mismatch means the write was truncated or mangled.
const readBytes = Buffer.byteLength(readBack, "utf8");
if (readBytes !== byteLen) {
  throw new Error(
    `read-back byte length ${readBytes} mismatches entry byte length ${byteLen}`,
  );
}
console.log(
  `wrote ${chars} characters, ${words.length} words (${byteLen} bytes) to /output/entry.txt`,
);
