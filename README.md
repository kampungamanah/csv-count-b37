[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/kampungamanah/csv-count-b37/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/kampungamanah/csv-count-b37/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

# CSV column count

For each line of the input file, write how many CSV fields it holds:
one plain decimal integer per line, in input order, each followed by
an LF. The program reads the only file `/input/<id>.in` and writes
`/output/<id>.out`.

## Scanner rules

- A double-quote toggles the in-quotes flag, wherever it stands — not
  only at the start of a field.
- Exception: a double-quote immediately followed by another
  double-quote while inside quotes consumes both as one literal quote
  and leaves the flag on.
- A comma while the flag is off ends the current field, so a line's
  field count is 1 + its outside-quote commas. An empty line has one
  field; a line of commas alone has one field more than its commas.
- A quote that is never closed keeps the flag on to the end of its
  line; the next line starts with the flag off again.
- Lines end at LF and nowhere else. Empty lines count anywhere,
  including a trailing empty line (a file ending in two LFs). No CR
  appears in the input; vertical tab, form feed, U+0085, U+2028 and
  friends are ordinary line content.
- Only U+002C (comma) and U+0022 (double-quote) mean anything.
  Backslashes, single quotes, semicolons, tabs, and the commas and
  quotation marks of other scripts are ordinary characters.

Examples: `"a,b" ,c` has 2 fields (the first comma is quoted, one
comma stands outside); `say "hi, there", ok` has 2; `"a""b",c` has 2
(the doubled quote is literal, so the quoted stretch runs to the
quote before the comma); `"""` has 1 (open, then a doubled literal
quote, never closed); an empty line has 1.

## Algorithm

Node.js (`main.ts`, plain JavaScript, no dependencies), chosen over
Python because a tight loop over a `Buffer` scans the largest allowed
file (12 MB) in about 0.2 s locally including interpreter start, far
inside the 3–12 s caps even on a grader several times slower.

The scan runs on raw bytes in a single pass. That is exact: the only
bytes that matter are comma (0x2C), double-quote (0x22) and LF (0x0A),
and no UTF-8 multibyte sequence ever contains a byte below 0x80, so
no character of another script, emoji, byte-order mark or NUL can be
mistaken for one of them. A 256-entry lookup table classifies each
byte, so ordinary text takes one lookup and a `continue`. There is
no recursion and no per-field or per-quote allocation, so lines with
~70,000 commas or ~70,000 quotes are unremarkable. Output is built
once with `join` and written in a single write.

## Verification

- All 5 public examples (`ex1-brief`, `ex2-brief`, `ex3-corners`,
  `p1-practice` at 12,000,000 bytes, `p2-lines` at 500,000 lines)
  reproduce their reference outputs byte for byte.
- Fuzzed against an independent reference implementation (a Python
  character-state machine over decoded text, sharing no code with the
  entry): 48,652 lines — every string up to length 6 over
  `{a, comma, quote, space}`, every comma/quote string up to length
  12, plus 35,000 random lines with Unicode look-alikes, emoji,
  control characters, BOM and NUL — 0 mismatches.
- Worst cases locally, each including Node start: a 70,000-field line
  ~0.14 s; 69,999 toggling quotes ~0.15 s; a 1 MB line ~0.16 s;
  500,000 short lines ~0.22 s; the 12 MB practice file ~0.19–0.25 s.
  All far under the 3–12 s caps.

## Run

```sh
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out` (creating
`/output` if needed). `INPUT_DIR` / `OUTPUT_DIR` environment
variables override those directories for local testing.
