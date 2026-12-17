# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=badge&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/gregorionainggolan8-tech/makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=badge&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/gregorionainggolan8-tech/makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/c/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=badge&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

One pass over the input bytes: spaces skipped, a-z upper-cased via a lookup
table, the `CCdd` + alphanumeric pattern checked by position, and mod-97
accumulated incrementally for the body while the first four characters are
kept as a head value (total = body × 10⁶ + head, 10⁶ mod 97 = 27). No regex,
no BigInt, no per-line allocation; answers are written straight into a
preallocated buffer. Reads `/input/<id>.in` (or `$MAKEFUN_INPUT_DIR`) and
writes `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`); falls back to
stdin → stdout for the local sample check.

Run: `node main.ts`
