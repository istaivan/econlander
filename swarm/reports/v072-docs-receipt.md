# v0.72 docs-truth — `docs/TEST_RECEIPT.md` ahead of its evidence

**Lane:** `docs-v0_72` · **Owner:** claude-code (read-only) · **Observed:** 2026-12-07 15:29–15:33Z

## Finding D1 — the receipt claims a green 42/42 battery that has not finished  (HIGH until fixed)

`docs/TEST_RECEIPT.md` (mtime 15:29:08Z), v0.72 section, lines 25–26:

> **Full battery.** `node tools/battery.mjs > _out/battery-v0.72-run.log` →
> **42/42**, `BATTERY DONE 42 ok / 0 not`.

At that moment `_out/battery-v0.72-run.log` was at **(18/42) modetest**, and
the same run had already recorded:

```
(6/42) karma exit=1 :: FAIL (0.0s)      # stale assertion: pool expected 36, found 72
```

So the line is not true of any run that exists. If the plan is a rerun after
`karmatest` is bumped to 72, the line becomes true only when that rerun prints it.
Until then it's a forecast written in the receipt's "authoritative" section. That
is the v0.60 failure mode (a receipt that disagrees with its own bytes), and the
ZIPs would carry it if they were cut now.

The artifact table is honest: every v0.72 row says `pending`.

**Ask:** write the battery line *from* the finished run's `BATTERY DONE` line (or
`_out/battery-v0.72*/SUMMARY`), after freeze, before packaging. The house rule:
"freeze docs before the final package; recompute checksums only after the bytes
stop".

## Also checked

- Author spelling in the receipt and every doc: clean (Stoothoff).
- The `constrainttest 19/19` claim matches this run: `(13/42) constrainttest exit=0`.
  (I didn't open its log to count 19.)
