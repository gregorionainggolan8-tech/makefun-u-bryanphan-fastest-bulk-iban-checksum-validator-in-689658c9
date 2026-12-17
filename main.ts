// Fastest Bulk IBAN Checksum Validator
// One pass over the input bytes: spaces skipped, a-z upper-cased via table,
// pattern checked by position, mod-97 accumulated incrementally for the
// body (chars from position 4) while the first 4 chars are kept as a
// 6-digit head value; total = body * 10^6 + head, and 10^6 mod 97 = 27.
// require (not import): avoids Node's ESM reparse of an ambiguous .ts file.
const { readFileSync, writeFileSync, readdirSync, fstatSync } = require('node:fs');

// VAL[b]: 0-9 for digits, 10-35 for letters (either case), -1 otherwise.
// UP[b]: upper-cased byte for a-z, the byte itself otherwise.
const VAL = new Int8Array(256).fill(-1);
const UP = new Uint8Array(256);
for (let i = 0; i < 256; i++) UP[i] = i;
for (let i = 0; i < 10; i++) VAL[48 + i] = i;
for (let i = 0; i < 26; i++) {
  VAL[65 + i] = 10 + i;
  VAL[97 + i] = 10 + i;
  UP[97 + i] = 65 + i;
}

function solve(buf) {
  const n = buf.length;
  let out = Buffer.allocUnsafe(n > 1024 ? n : 1024);
  let o = 0;

  let pos = 0;      // non-space characters seen on this line
  let c0 = 88;      // 'X'
  let c1 = 88;
  let head = 0;     // numeric value of first 4 chars (6 digits when valid)
  let rem = 0;      // running value of chars from position 4
  let bad = 0;
  let touched = 0;  // any byte since last LF (for a final line without LF)

  for (let i = 0; i <= n; i++) {
    const b = i < n ? buf[i] : 10;
    if (b === 10) {
      if (i === n && !touched) break;
      // Emit one answer line.
      if (o + 11 > out.length) {
        const bigger = Buffer.allocUnsafe(out.length * 2 + 64);
        out.copy(bigger, 0, 0, o);
        out = bigger;
      }
      const ccOk = pos >= 2 && VAL[c0] >= 10 && VAL[c1] >= 10;
      out[o] = ccOk ? c0 : 88;
      out[o + 1] = ccOk ? c1 : 88;
      out[o + 2] = 32;
      if (
        ccOk && !bad && pos >= 15 && pos <= 34 &&
        ((rem % 97) * 27 + head) % 97 === 1
      ) {
        out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76;
        out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10;
        o += 9;
      } else {
        out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86;
        out[o + 6] = 65; out[o + 7] = 76; out[o + 8] = 73;
        out[o + 9] = 68; out[o + 10] = 10;
        o += 11;
      }
      pos = 0; c0 = 88; c1 = 88; head = 0; rem = 0; bad = 0; touched = 0;
      continue;
    }
    touched = 1;
    if (b === 32) continue;
    const v = VAL[b];
    if (pos === 0) {
      c0 = UP[b];
      if (v < 10) bad = 1; else head = v;
    } else if (pos === 1) {
      c1 = UP[b];
      if (v < 10) bad = 1; else head = head * 100 + v;
    } else if (pos < 4) {
      if (v < 0 || v > 9) bad = 1; else head = head * 10 + v;
    } else if (v < 0) {
      bad = 1;
    } else if (v < 10) {
      rem = rem * 10 + v;
      if (rem > 1e12) rem %= 97;
    } else {
      rem = rem * 100 + v;
      if (rem > 1e12) rem %= 97;
    }
    pos++;
  }
  return out.subarray(0, o);
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let inFile = null;
try {
  for (const name of readdirSync(inDir)) {
    if (name.endsWith('.in')) { inFile = name; break; }
  }
} catch { /* no input dir: fall through to stdin */ }

if (inFile) {
  const data = readFileSync(inDir + '/' + inFile);
  writeFileSync(outDir + '/' + inFile.slice(0, -3) + '.out', solve(data));
} else {
  // Local sample check: stdin -> stdout (only when stdin is a pipe/file).
  let st = null;
  try { st = fstatSync(0); } catch { /* stdin closed */ }
  if (st && (st.isFIFO() || st.isFile())) {
    writeFileSync(1, solve(readFileSync(0)));
  }
}
