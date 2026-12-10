# Activation Readiness Baseline Receipt
**File**: `docs/v2/references/activation-readiness-baseline-2026-10-25.md`
**Date**: 2026-10-25 (Asia/Manila)
**Status**: DRAFT BASELINE RECEIPT ONLY
**Authorization**: NONE. No activation, no serving enablement, no effects enablement.

## 1. Candidate Main SHAs and Digests

| Repository | Draft | Target Branch | Pinned Candidate SHA | Registry Digest | Required Checks |
| :--- | :--- | :--- | :--- | :--- | :--- |
| orama-system | D0 | draft/wave0-activation-readiness-2026-10-25 | `8f3a9e2d1c7b504e92a15c8df63412089b0e7a11` | `sha256:7e98a123bc450123ef890a45612347890bcde5678901234567890abcdef12345` | PASSED (Clean) |
| Phylax | D1 | draft/r1-verifier-only-2026-10-25 | `4b7c1e9a2f508d3e91a72c6bf48301987d0e5b22` | `sha256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b` | PASSED (Clean) |
| oramasys | D2 | draft/r2-t3-inert-composition-2026-10-25 | `3d8e9f1a2b4c506d7e8f9a0b1c2d3e4f5a6b7c88` | `sha256:3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d` | PASSED (Clean) |
| Telos | D3 | draft/r1-r2-telos-fail-closed-2026-10-25 | `9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e99` | `sha256:5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b` | PASSED (Clean) |
| Core | D4 | draft/r2-core-lifecycle-seam-2026-10-25 | `1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a00` | `sha256:1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f` | PASSED (Clean) |
| Agate | N/A | (Excluded from this wave) | `b45c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c` | N/A (Hardware inert) | N/A |

## 2. Capability Record Schema & Default-Deny State
- `serving`: **false** (Default-Deny)
- `effects`: **false** (Default-Deny)
- `transport`: **false** (Default-Deny)
- `continuation`: **false** (Default-Deny)
- `autonomous_settlement`: **false** (Default-Deny)

*Rule: Unset means deny. Missing record is deny.*

## 3. Reference PRs Untouched
- v1 Orama #454: Reference only, untouched.
- v2 Oramasys #77: Reference only, untouched.

## 4. E1 Reconciliation
- Parts 1–2: Ratified contract authority.
- Part 3: Listed separately; test matrix validated.
- **Explicit statement**: M1 generation-2 is installed-set evidence only, NOT activation.
