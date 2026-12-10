# Perpetua Orama Release Flow (Releases 0–2)

> **Orama Release 2 Verification & Qualification Console** — Activation-readiness baseline, verification-only serving, and T3 durable human-in-the-loop (HITL) effects qualification workbench.

[![Status: Draft Qualification](https://img.shields.io/badge/Status-Draft%20Qualification%20Only-amber.svg)](#safety--authorization-boundary)
[![ORAMA_GRANT_SERVING: Unset](https://img.shields.io/badge/ORAMA__GRANT__SERVING-Unset%20(Default%20Deny)-red.svg)](#safety--authorization-boundary)
[![Effects Capability: Deny](https://img.shields.io/badge/effects%20bit-DENY-red.svg)](#wave-0--activation-readiness-baseline)

Repository: [`diazMelgarejo/perpetua-orama-release-flow`](https://github.com/diazMelgarejo/perpetua-orama-release-flow)

---

## Safety & Authorization Boundary

**Primary safety rule:** A merged PR, a green CI run, a ratified specification, or a qualified evidence run is **not** an authorization to enable serving or autonomy.

- **Status:** Draft planning and qualification only (`2026-10-25`, Asia/Manila).
- **Authorization:** None. No activation, no serving enablement, no live effects enablement, no merge, and no ref movement.
- **`ORAMA_GRANT_SERVING`:** Remains **unset** (fail-closed safe default; `/readyz` returns HTTP `503` until an explicit operator record and exact binary/config digests exist).
- **`effects` capability bit:** Remains **deny** (`false`) by default across Wave 0–2.
- **In-Scope:** Wave 0 (Activation-Readiness Baseline), Release 1 (Verification-Only Serving), and Release 2 (T3 Durable HITL Effects with local inert dry-run driver `orama.inert.dryrun.v2`) through the four draft qualification gates.
- **Out-of-Scope:** Release 3 (T4 transport), Release 4 (T5 continuation), Release 5 (C4 remote autonomy), external provider calls, live side effects, `Agate` hardware eligibility, and operator enablement records.
- **Preserved References:** `orama-system#454` and `oramasys#77` are referenced as contract inputs only and remain untouched.

---

## Architecture Overview

The application models and verifies the three sequential release stages across the affected Orama subsystems (`orama-system`, `Phylax`, `oramasys`, `Telos`, and conditional `Core`):

### Wave 0 — Activation-Readiness Baseline (`D0`)
Implemented in `src/core/capability.ts` and `src/components/Release0BaselineView.tsx`:
- **Runtime Capability Record (`CapabilityRecord`):** Five independent default-deny bits (`serving`, `effects`, `transport`, `continuation`, `autonomous_settlement`). None can be inferred from another; missing records fail closed to deny.
- **Startup Refusal Matrix:** Evaluates and refuses before dispatch for forbidden configurations:
  - `serving` without a verify-only authority
  - `effects` without a valid permit verifier
  - `transport` without Telos egress/TLS policy
  - `autonomous_settlement` without a C4 activation record
  - Any condition turning a monitoring/export failure into a permission
  - Any condition conflating `serving=true` as `effects=true`
- **Public Error Vocabulary (`createPublicError`):** Frozen, zero-leakage error sanitizer that strips signing seeds, keys, filesystem paths, raw grant identifiers, and policy internals, exposing only stable `correlation_id`, `error_code`, `redacted_reason`, and `receipt_token` fields.

### Release 1 — Verification-Only Serving (`D1`–`D3`)
Implemented in `src/core/phylax.ts`, `src/core/oramasys.ts`, `src/core/telos.ts`, and `src/components/Release1ServingView.tsx`:
- **Phylax (`D1` — `PhylaxVerifier`):** Verifier-only read-only authority with zero issuer-write endpoints. Enforces revocation freshness (`<= 60s`) and returns redacted denial codes (`STALE_REVOCATION`, `UNKNOWN_KEY`, `MALFORMED_GRANT`, `REVOKED_GRANT`, `MISSING_CAPABILITY_RECORD`, `UNAUTHORIZED_CALLER`, `UNAVAILABLE_VERIFIER`).
- **Oramasys (`D2` — `OramasysAdmissionServer`):** Exposes `/healthz` and `/readyz` reporting four independent, non-inferred readiness facts (`verifier_ready`, `issuer_ready`, `serving_enabled`, `autonomous_policy_ready`). Returns a stable **HTTP `503`** when `ORAMA_GRANT_SERVING` is absent, and records append-only `AuditDenialReference` entries without mutating `StepLedger`.
- **Telos (`D3` — `TelosPolicyEngine`):** Local loopback allowlist (`localhost`, `127.0.0.1`, `::1`, `0.0.0.0`), explicit egress denial for external/provider hosts, strict TLS (`https:`) enforcement for bearer-bearing redirects, and `trust_env=False`.

### Release 2 — T3 Durable HITL Effects (`D2` Composition Adapter + `D4` Seam)
Implemented in `src/core/compositionAdapter.ts` and `src/components/Release2HitlStudioView.tsx`:
- **Sealed Command Envelopes Only:** Rejects raw shell strings, shell binaries (`sh`, `bash`, `zsh`, `exec`), and shell metacharacters (`;`, `|`, `&`, `` ` ``, `$`).
- **Two-Phase Cryptographic Verification:**
  1. **Admission check:** Verifies caller authority via Phylax before binding approval.
  2. **Final execution boundary:** Re-verifies the bound approval immediately prior to dispatch against `attempt_id`, `principal_id`, canonical `payload_digest`, `target_service`, `fencing_epoch`, and `expires_at`.
- **Durable State Machine & Atomic Fencing:**
  ```text
  prepared ──▶ authorized ──▶ dispatched ──▶ acknowledged | unknown | refused
  ```
  Ledger transition to `dispatched`, single-use HITL approval consumption, and target `fencing_epoch` reservation commit atomically.
- **Inert Dry-Run Driver:** Dispatches exclusively to `orama.inert.dryrun.v2` (`dry_run: true`), producing deterministic receipts without external side effects.
- **Crash Qualification & `unknown` Preservation:** Supports fault injection at all 5 durable boundaries (`BOUNDARY_1_PREPARED` through `BOUNDARY_5_POST_PUBLICATION`). Crashes at dispatch (`BOUNDARY_3_DISPATCHED`) reconcile durably to `unknown`—never silently rolling back or retrying.
- **Idempotency & Manual Reconciliation:** Exact replays of `acknowledged` attempts return the stored receipt; duplicate/conflicting attempts refuse; `unknown` holds support authenticated, append-only manual reconciliation.

---

## Draft PR Plan (`D0`–`D4`)

| Draft | Repository | Draft Branch | Depends On (Untouched) | Scope / Gate Role |
| :--- | :--- | :--- | :--- | :--- |
| **D0** | `orama-system` | `draft/wave0-activation-readiness-2026-10-25` | `#454` (reference only) | Wave 0 receipt & capability-record schema |
| **D1** | `Phylax` | `draft/r1-verifier-only-2026-10-25` | `E1` / `ADR 71` contracts | Verifier-only authority & grant-verify contract |
| **D2** | `oramasys` | `draft/r2-t3-inert-composition-2026-10-25` | `#77` (reference only) | Readiness, ledger, fencing, inert composition adapter |
| **D3** | `Telos` | `draft/r1-r2-telos-fail-closed-2026-10-25` | `D1` & `D2` contracts | Verify-only exposure, egress deny, stable `503` |
| **D4** | `Core` | `draft/r2-core-lifecycle-seam-2026-10-25` | Neutral scheduler seam | Lifecycle seam only (no policy, provider, or effect code) |

> `Agate` is excluded from this wave because the Release 2 driver is local, inert, and dry-run.

---

## The Four Explicit Draft Qualification Gates

Passing an earlier wave does not automatically close these gates; each remains an explicit draft gate backed by qualification evidence in `src/core/draftManager.ts` and `src/components/QualificationGatesView.tsx`:

1. **Trusted Effect-Grant Composition** — Sealed envelopes, admission checks, atomic epoch + ledger commits, exact replay idempotency, inert driver execution.
2. **Final-Boundary Authorization** — Secondary pre-dispatch verification bound to attempt, principal, payload digest, target, epoch, and expiry; single-use HITL confirmation.
3. **Isolation Evidence** — Phylax read-only verification, zero issuer-write exposure, Telos local-only egress policy, `ORAMA_GRANT_SERVING` unset (`503` default).
4. **Subprocess Crash Qualification** — Boundary crash simulation across all 5 durable boundaries; Boundary 3 crashes reconcile cleanly to `unknown`.

---

## Project Structure

```text
.
├── docs/
│   └── v2/
│       └── references/
│           ├── activation-readiness-baseline-2026-10-25.md    # Wave 0 baseline receipt
│           └── release-2-qualification-receipt-2026-10-25.md   # Release 2 qualification receipt
├── src/
│   ├── core/                                                   # Decoupled domain logic & tests
│   │   ├── types.ts                                            # Contracts, schemas, & ledger types
│   │   ├── cryptoUtils.ts                                      # Canonical JSON & deterministic SHA-256
│   │   ├── capability.ts                                       # Capability record, refusal matrix, error sanitizer
│   │   ├── phylax.ts                                           # Verifier-only authority & revocation checks
│   │   ├── oramasys.ts                                         # /healthz, /readyz (4 facts), & denial audit log
│   │   ├── telos.ts                                            # Local egress allowlist & TLS redirect checks
│   │   ├── compositionAdapter.ts                               # T3 adapter, HITL binding, crash recovery, inert driver
│   │   ├── adversarialTests.ts                                 # 13 mandatory adversarial scenarios
│   │   ├── draftManager.ts                                     # D0–D4 PR specs, 4 draft gates, receipt generators
│   │   └── orama.test.ts                                       # Node test suite (node:test)
│   ├── components/                                             # Interactive React + Tailwind UI views
│   │   ├── Header.tsx                                          # Safety banner, emergency stop, & tab navigation
│   │   ├── DraftPrsView.tsx                                    # D0–D4 specs, candidate SHAs, universal checklist
│   │   ├── Release0BaselineView.tsx                            # Capability toggles, refusal evaluator, error sandbox
│   │   ├── Release1ServingView.tsx                             # Phylax verifier, /readyz 503 probe, Telos egress
│   │   ├── Release2HitlStudioView.tsx                          # T3 state machine, HITL modal, crash fault injection
│   │   ├── AdversarialTestsView.tsx                            # 13-scenario adversarial runner & inspector
│   │   ├── QualificationGatesView.tsx                          # 4 draft gates evidence matrix
│   │   └── ReceiptsViewer.tsx                                  # Dated receipt viewer, copy & Markdown export
│   ├── App.tsx                                                 # Application shell & shared capability state
│   ├── main.tsx                                                # React entry point
│   └── index.css                                               # Tailwind CSS v4 configuration
├── .env.example                                                # Environment variable template
├── index.html                                                  # HTML entry point & metadata
├── metadata.json                                               # Applet manifest
├── package.json                                                # Scripts & dependencies
├── tsconfig.json                                               # TypeScript configuration
└── vite.config.ts                                              # Vite configuration
```

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (tested with Node `22` / `@types/node ^22.14.0`)
- **npm** (or `bun` if preferred)

### Installation

```bash
npm install
```

### Run the Development Server

Starts the Vite UI workbench on port `3000`:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Run Unit & Adversarial Tests

Runs the deterministic `node:test` suite (`src/core/orama.test.ts`), including capability default-deny assertions, startup refusal matrix checks, Phylax/Telos/Oramasys contracts, two-phase tampering rejection, Boundary 3 crash reconciliation, and all **13 mandatory adversarial scenarios**:

```bash
npx --yes tsx --test src/core/orama.test.ts
```

### Type-Check & Production Build

```bash
# TypeScript verification
npm run lint

# Production bundle
npm run build
```

---

## Environment Variables

See `.env.example` for reference:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

- **Do not commit real secrets or API keys.**
- **`ORAMA_GRANT_SERVING`** must remain **unset** in Wave 0–2 environments to preserve fail-closed default-deny behavior.

---

## Workbench Views

1. **Draft PRs (`D0–D4`):** Inspect branch names, pinned candidate SHAs, registry/manifest digests, non-merge disclaimers, and the Section 7 universal checklist.
2. **R0: Baseline & Refusal:** Toggle the 5 capability bits, test the startup refusal matrix under simulated subsystem states, and verify zero-leakage error sanitization.
3. **R1: Verifier Serving:** Test Phylax grant/revocation freshness verification, probe Oramasys `/healthz` and `/readyz` (`503` vs `200`), and test Telos host allowlist egress rules.
4. **R2: T3 HITL Effects:** Step through `Prepare` → `HITL Approval Modal` → `Atomic Dispatch`, toggle post-approval payload tampering, inject crashes at Boundaries 1–5, reconcile `unknown` states, and inspect the durable `StepLedger`.
5. **Adversarial Suite:** Run and inspect cryptographic evidence for all 13 adversarial scenarios (`ADV-01` through `ADV-13`).
6. **4 Draft Gates:** Review verified evidence items across Gates 1–4.
7. **Dated Receipts:** View, copy, or download the normative Markdown receipts in `docs/v2/references/`.

---

## License

Apache-2.0 (see source file SPDX headers).
