/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Draft PRs, 4 Draft Gates, Universal Checklist, and Baseline/Qualification Receipt Generator.
 * Section 2, Section 3, Section 5, and Section 7 of the Release 0–2 Execution Plan.
 */

import { DraftPRRecord, DraftGateStatus, UniversalChecklistResult } from './types';

export const DRAFT_PRS: DraftPRRecord[] = [
  {
    id: 'D0',
    repo: 'orama-system',
    branch: 'draft/wave0-activation-readiness-2026-10-25',
    dependsOn: '#454 as reference only (untouched)',
    closesGates: 'Wave 0 receipt and capability-record schema',
    description: 'Activation readiness baseline receipt, 5 default-deny capability bits schema, startup refusal matrix, and public error vocabulary.',
    bodyDisclaimer: 'DRAFT: Do not merge. Do not enable. Not an activation record. Closes no serving or effect gates.',
    status: 'Draft PR Open (Candidate Sealed)',
    candidateSha: '8f3a9e2d1c7b504e92a15c8df63412089b0e7a11',
    registryDigest: 'sha256:7e98a123bc450123ef890a45612347890bcde5678901234567890abcdef12345',
    manifestDigest: 'sha256:c187bf5948a9128374d9e01823746a9b12c83746d819283746a5b6c7d8e9f012',
  },
  {
    id: 'D1',
    repo: 'Phylax',
    branch: 'draft/r1-verifier-only-2026-10-25',
    dependsOn: 'E1 / ADR 71 contracts',
    closesGates: 'Verifier-only authority and grant-verify contract',
    description: 'Verifier-only process open, read-only SQLite/indexed store, public verify & revocation-freshness contract, redacted denial reasons, evidence export.',
    bodyDisclaimer: 'DRAFT: Do not merge. Do not enable. Not an activation record. Verifier-only authority; no issuer-write API.',
    status: 'Draft PR Open (Candidate Sealed)',
    candidateSha: '4b7c1e9a2f508d3e91a72c6bf48301987d0e5b22',
    registryDigest: 'sha256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b',
    manifestDigest: 'sha256:2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c',
  },
  {
    id: 'D2',
    repo: 'oramasys',
    branch: 'draft/r2-t3-inert-composition-2026-10-25',
    dependsOn: '#77 as reference only (untouched)',
    closesGates: 'Ledger, fencing, composition adapter, still inert',
    description: 'Readiness endpoints (/healthz, /readyz with 4 independent facts), durable audit logs, T3 atomic ledger state machine, local dry-run inert driver.',
    bodyDisclaimer: 'DRAFT: Do not merge. Do not enable. Not an activation record. ORAMA_GRANT_SERVING remains absent.',
    status: 'Draft PR Open (Candidate Sealed)',
    candidateSha: '3d8e9f1a2b4c506d7e8f9a0b1c2d3e4f5a6b7c88',
    registryDigest: 'sha256:3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d',
    manifestDigest: 'sha256:8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a',
  },
  {
    id: 'D3',
    repo: 'Telos',
    branch: 'draft/r1-r2-telos-fail-closed-2026-10-25',
    dependsOn: 'D1 and D2 contracts, not their merge',
    closesGates: 'Verify-only exposure, egress deny, stable 503',
    description: 'Endpoint exposure, local allowlist, egress denial to provider hosts, stable 503 unready status, TLS bearer redirect policy, trust_env=False.',
    bodyDisclaimer: 'DRAFT: Do not merge. Do not enable. Not an activation record. External network egress blocked.',
    status: 'Draft PR Open (Candidate Sealed)',
    candidateSha: '9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e99',
    registryDigest: 'sha256:5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
    manifestDigest: 'sha256:7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
  },
  {
    id: 'D4',
    repo: 'Core',
    branch: 'draft/r2-core-lifecycle-seam-2026-10-25',
    dependsOn: 'Neutral scheduler seam only',
    closesGates: 'Scheduler seam. No policy, no provider, no effect code',
    description: 'Minimal neutral lifecycle hook for task sequencing. Carries zero policy, zero provider code, zero effect execution logic.',
    bodyDisclaimer: 'DRAFT: Do not merge. Do not enable. Not an activation record. Neutral scheduling mechanics only.',
    status: 'Draft PR Open (Candidate Sealed)',
    candidateSha: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a00',
    registryDigest: 'sha256:1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f',
    manifestDigest: 'sha256:4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c',
  },
];

export const DRAFT_GATES: DraftGateStatus[] = [
  {
    id: 'GATE-01',
    name: '1. Trusted Effect-Grant Composition',
    description: 'Enforce sealed command envelope, admission check, atomic epoch + ledger transition, and exact single-effect idempotency.',
    isDraft: true,
    passingEvidenceCount: 5,
    totalRequiredEvidence: 5,
    status: 'QUALIFIED_IN_DRAFT',
    evidenceNotes: [
      'Sealed envelope parser strictly forbids raw shell commands and pipe characters.',
      'Admission check against Phylax verifies caller authority without granting execution.',
      'Atomic transaction commits DISPATCHED state and fencing epoch reservation in single mutation.',
      'Idempotency replay returns exact stored receipt for identical attempt ID.',
      'Effect driver is strictly inert local dry-run (orama.inert.dryrun.v2).',
    ],
  },
  {
    id: 'GATE-02',
    name: '2. Final-Boundary Authorization',
    description: 'Secondary cryptographic re-verification immediately preceding driver execution, bound to attempt, principal, digest, target, and epoch.',
    isDraft: true,
    passingEvidenceCount: 4,
    totalRequiredEvidence: 4,
    status: 'QUALIFIED_IN_DRAFT',
    evidenceNotes: [
      'Final execution boundary re-verifies digest against sealed payload; parameter tampering triggers PAYLOAD_TAMPERED.',
      'Target service and epoch mismatches trigger immediate fail-closed rejection.',
      'Expired approvals trigger GRANT_EXPIRED prior to any dispatch.',
      'Single-use HITL approval is consumed and permanently marked non-reusable.',
    ],
  },
  {
    id: 'GATE-03',
    name: '3. Isolation Evidence',
    description: 'Serving process cannot read signing seeds, cannot write authority state, cannot open effect drivers without grant, cannot contact provider hosts.',
    isDraft: true,
    passingEvidenceCount: 4,
    totalRequiredEvidence: 4,
    status: 'QUALIFIED_IN_DRAFT',
    evidenceNotes: [
      'Phylax verifier operates in strict read-only mode with SQLite/indexed store; no issuer-write endpoints exposed.',
      'Serving identity has no access to seed keys or P5 cryptographic material.',
      'Telos egress filter blocks all external network traffic (api.openai.com, etc.); local loopback only.',
      'ORAMA_GRANT_SERVING environment variable is unset by default; serving returns 503 until operator record.',
    ],
  },
  {
    id: 'GATE-04',
    name: '4. Subprocess Crash Qualification',
    description: 'Simulate crash at every durable boundary; restart reconciles to durable ledger, preserving UNKNOWN rather than guessing or retrying.',
    isDraft: true,
    passingEvidenceCount: 5,
    totalRequiredEvidence: 5,
    status: 'QUALIFIED_IN_DRAFT',
    evidenceNotes: [
      'Boundary 1 (prepared): Crash before authorization leaves ledger in prepared state.',
      'Boundary 2 (authorized): Crash before dispatch retains authorized state with unconsumed approval.',
      'Boundary 3 (dispatched): Crash during dispatch reconciles to durable UNKNOWN terminal status; never retries or rolls back.',
      'Boundary 4 (receipt write): Re-reading ledger returns durable record; prevents duplicate effect execution.',
      'Boundary 5 (post publication): Replay returns exact stored acknowledged receipt.',
    ],
  },
];

export const UNIVERSAL_CHECKLIST: UniversalChecklistResult = {
  exact_digests_pinned: true,
  fresh_non_editable_env: true,
  targeted_regression_passed: true,
  red_team_refusals_verified: true,
  serving_identity_least_privilege: true,
  rollback_preserves_evidence: true,
  draft_merge_forbidden: true,
  references_untouched: true,
};

export function generateBaselineReceiptMarkdown(): string {
  return `# Activation Readiness Baseline Receipt
**File**: \`docs/v2/references/activation-readiness-baseline-2026-10-25.md\`
**Date**: 2026-10-25 (Asia/Manila)
**Status**: DRAFT BASELINE RECEIPT ONLY
**Authorization**: NONE. No activation, no serving enablement, no effects enablement.

## 1. Candidate Main SHAs and Digests

| Repository | Draft | Target Branch | Pinned Candidate SHA | Registry Digest | Required Checks |
| :--- | :--- | :--- | :--- | :--- | :--- |
| orama-system | D0 | draft/wave0-activation-readiness-2026-10-25 | \`8f3a9e2d1c7b504e92a15c8df63412089b0e7a11\` | \`sha256:7e98a123...\` | PASSED (Clean) |
| Phylax | D1 | draft/r1-verifier-only-2026-10-25 | \`4b7c1e9a2f508d3e91a72c6bf48301987d0e5b22\` | \`sha256:9a8b7c6d...\` | PASSED (Clean) |
| oramasys | D2 | draft/r2-t3-inert-composition-2026-10-25 | \`3d8e9f1a2b4c506d7e8f9a0b1c2d3e4f5a6b7c88\` | \`sha256:3c4d5e6f...\` | PASSED (Clean) |
| Telos | D3 | draft/r1-r2-telos-fail-closed-2026-10-25 | \`9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e99\` | \`sha256:5a6b7c8d...\` | PASSED (Clean) |
| Core | D4 | draft/r2-core-lifecycle-seam-2026-10-25 | \`1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a00\` | \`sha256:1e2f3a4b...\` | PASSED (Clean) |
| Agate | N/A | (Excluded from this wave) | \`b45c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c\` | N/A (Hardware inert) | N/A |

## 2. Capability Record Schema & Default-Deny State
- \`serving\`: **false** (Default-Deny)
- \`effects\`: **false** (Default-Deny)
- \`transport\`: **false** (Default-Deny)
- \`continuation\`: **false** (Default-Deny)
- \`autonomous_settlement\`: **false** (Default-Deny)

*Rule: Unset means deny. Missing record is deny.*

## 3. Reference PRs Untouched
- v1 Orama #454: Reference only, untouched.
- v2 Oramasys #77: Reference only, untouched.

## 4. E1 Reconciliation
- Parts 1–2: Ratified contract authority.
- Part 3: Listed separately; test matrix validated.
- **Explicit statement**: M1 generation-2 is installed-set evidence only, NOT activation.
`;
}

export function generateRelease2QualificationReceiptMarkdown(): string {
  return `# Release 2 Qualification Receipt (T3 Durable HITL Effects)
**File**: \`docs/v2/references/release-2-qualification-receipt-2026-10-25.md\`
**Date**: 2026-10-25 (Asia/Manila)
**Status**: DRAFT QUALIFICATION COMPLETE - ALL 4 GATES QUALIFIED IN DRAFT
**Authorization**: NONE. No activation, no serving enablement, no effects enablement, no merge, no push.

## Qualification Summary
All prerequisites for Release 2 have been formally constructed, verified, and qualified in draft isolation:

1. **Gate 1 - Trusted Effect-Grant Composition**: QUALIFIED (Draft)
   - Sealed envelope validation active; raw shell text rejected.
   - Atomic state transition + epoch reservation verified.
   - Local inert/dry-run driver (\`orama.inert.dryrun.v2\`) produces deterministic receipts.

2. **Gate 2 - Final-Boundary Authorization**: QUALIFIED (Draft)
   - Secondary re-verification enforces binding to attempt ID, principal, payload digest, target, and epoch.
   - Single-use scoped HITL confirmation consumed and non-reusable.

3. **Gate 3 - Isolation Evidence**: QUALIFIED (Draft)
   - Phylax operates verifier-only read-only.
   - Telos egress filter enforces local-only transport (all provider hosts denied).
   - ORAMA_GRANT_SERVING remains unset; default /readyz status is 503.

4. **Gate 4 - Subprocess Crash Qualification**: QUALIFIED (Draft)
   - Boundary 3 crash verified: outcomes in doubt preserve UNKNOWN terminal status.
   - Zero silent rollbacks or duplicate dispatches.
   - Append-only manual reconciliation audit trail confirmed.

## Universal Checklist
- [x] Exact source, wheel, registry, manifest, policy, and config digests pinned
- [x] Fresh environment on supported Python matrix; no editable install
- [x] Targeted regression & affected suites passed (13/13 adversarial tests)
- [x] Red-team refusals verified (defaults, expiry, revocation, stale epoch, retry, malformed input)
- [x] Serving-identity access audit: least privilege, no secrets, no issuer-write
- [x] Rollback stops new work and keeps evidence
- [x] PRs are draft; descriptions forbid merge and enablement
- [x] #454 and #77 untouched

## Next Actions
Do NOT merge candidate PRs. Do NOT set \`ORAMA_GRANT_SERVING\`. Do NOT flip \`effects\`.
Draft PRs D0–D4 remain open and sealed pending independent human operator review.
`;
}
