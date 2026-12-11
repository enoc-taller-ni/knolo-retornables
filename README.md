# Returnable crate deposits · Cajas retornables

When five beverage crates come back but only three were owed, how much of the deposit should be credited? This Spanish-language Knolo Knowledge Pack uses a fictional delivery ledger from Nicaragua. At C$60 per crate, credit **C$180**, record the other **two crates for review**, and leave the beverage sale unchanged.

**Entrant:** Enoc Aguilar · **Challenge lane:** 3, reusable open Knowledge Packs · **License:** [Apache-2.0](LICENSE). An AI agent produced the original examples, assembled the pack and ran the tests on behalf of the entrant. All data are fictional.

## What the two receipts cover

| Search | Expected result from the ledger | Portable evidence |
| --- | --- | --- |
| `retorno válido depósito C$60` | Of 10 crates delivered, 7 come back. Credit C$420; the C$1,200 beverage sale stands and C$180 in deposits remains outstanding. | [Receipt](receipts/valid-return.bundle.json) · [citation](receipts/valid-return.cite.json) |
| `retorno excedente pendiente revisión` | Of 5 crates received, only 3 match the open balance. Credit C$180; no extra refund or new deposit for the 2 unmatched crates. | [Receipt](receipts/over-return.bundle.json) · [citation](receipts/over-return.cite.json) |

The [source ledger](knowledge/conciliacion-cajas-retornables.md) is readable without Knolo. The business test reads that same table and checks the amounts against the physical counts. The receipts separately establish that the searches can be replayed against the pinned image; they do not certify the accounting policy of any real business.

## Pinned image

| Field | Value |
| --- | --- |
| `byteSha256` | `e6ec36ad895dce2178cf72f8651cc267a75663e51f9659b5d21613727713f663` |
| `stateRoot` | `sha256-54c21e2cf8c3ab5d70e1b663b29d647d1465cbfdac319e48809797aa96b636c1` |

[Image](dist/files.v5) · [machine-readable pins](dist/pins.json) · [read-only policy](dist/policy.json) · [full verify and cite output for both queries](receipts/verification.txt)

## Verify the published receipts

From the repository root, run the ledger test with Node.js 20 or later. For the receipt commands, the first `npx` invocation needs the published CLI in the npm cache or access to npm. Set `npm_config_offline=true` after caching to force offline verification.

```bash
node scripts/test-business.mjs
npx -y @knolo/cli@6.2.11 receipt verify receipts/valid-return.bundle.json --pack dist/files.v5
npx -y @knolo/cli@6.2.11 receipt cite receipts/valid-return.bundle.json --pack dist/files.v5
npx -y @knolo/cli@6.2.11 receipt verify receipts/over-return.bundle.json --pack dist/files.v5
npx -y @knolo/cli@6.2.11 receipt cite receipts/over-return.bundle.json --pack dist/files.v5
```

Both `verify` commands should return `ok: true`, `integrity: record-and-replay` and `decision: allow`. Both `cite` commands should return `knolo-verified-answer-v1` with the image pin above.

## Rebuild the image and record new searches

To reproduce from the source instead of using the distributed image:

```bash
node scripts/build-local.mjs
node scripts/regenerate-receipts.mjs
```

The build uses `@knolo/box@0.1.2`; unchanged source bytes rebuild to the same image. The recorder starts `@knolo/mcp@0.2.4` locally and exports two new receipts with the pinned CLI. It prints a temporary directory for the new bundles and citations, leaving `receipts/` intact. New receipt IDs and timestamps can differ.
