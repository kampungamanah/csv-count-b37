// CSV column count — first-to-pass entry.
//
// Scanner (taken to the letter): a double-quote toggles the in-quotes
// flag, EXCEPT a double-quote immediately followed by another
// double-quote while inside quotes consumes both as one literal quote
// and leaves the flag on. A comma while the flag is off ends the
// current field, so a line's field count is 1 + its outside-quote
// commas. Lines end at LF only; the flag resets at every LF.
//
// The scan runs on raw bytes. That is exact here: the only bytes that
// matter are comma (0x2C), double-quote (0x22) and LF (0x0A), and no
// UTF-8 multibyte sequence ever contains a byte below 0x80, so no
// character of another script, emoji, BOM or NUL can be mistaken for
// one of them. One pass over the file, O(n) time, no recursion, so
// lines with ~70,000 commas or quotes are unremarkable.

const fs = require("fs");
const path = require("path");

const COMMA = 0x2c;
const QUOTE = 0x22;
const LF = 0x0a;

// One lookup per byte instead of three comparisons: most bytes in a
// 12 MB file are ordinary text and take the fast `kind === 0` path.
const KIND = new Uint8Array(256);
KIND[COMMA] = 1;
KIND[QUOTE] = 2;
KIND[LF] = 3;

function countFields(data) {
  const counts = [];
  let fields = 1;
  let inQuotes = false;
  const n = data.length;
  for (let i = 0; i < n; i++) {
    const kind = KIND[data[i]];
    if (kind === 0) continue;
    if (kind === 2) {
      if (inQuotes && i + 1 < n && data[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: literal, flag stays on
      } else {
        inQuotes = !inQuotes;
      }
    } else if (kind === 1) {
      if (!inQuotes) fields++;
    } else {
      counts.push(fields);
      fields = 1;
      inQuotes = false;
    }
  }
  // The brief guarantees a trailing LF, so the loop above has already
  // closed the last line. This only guards a file that ends without
  // one; it never adds a line to a well-formed file.
  if (n > 0 && data[n - 1] !== LF) counts.push(fields);
  return counts;
}

function main() {
  const inputDir = process.env.INPUT_DIR || "/input";
  const outputDir = process.env.OUTPUT_DIR || "/output";
  const all = fs.readdirSync(inputDir);
  const names = all.filter((name) => name.endsWith(".in"));
  const inputName = names.length > 0 ? names[0] : all[0];
  const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;
  const data = fs.readFileSync(path.join(inputDir, inputName));
  const counts = countFields(data);
  fs.mkdirSync(outputDir, { recursive: true });
  const text = counts.length > 0 ? counts.join("\n") + "\n" : "";
  fs.writeFileSync(path.join(outputDir, id + ".out"), text);
}

main();
