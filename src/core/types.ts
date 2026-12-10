/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Normative contracts & data schemas for Orama Releases 0–2:
 * Wave 0 (Activation Readiness Baseline), Release 1 (Verification-Only Serving),
 * and Release 2 (T3 Durable HITL Effects).
 */

export interface CapabilityRecord {
  serving: boolean;
  effects: boolean;
  transport: boolean;
  continuation: boolean;
  autonomous_settlement: boolean;
}

export const DEFAULT_DENY_CAPABILITIES: CapabilityRecord = Object.freeze({
  serving: false,
  effects: false,
  transport: false,
  continuation: false,
  autonomous_settlement: false,
});

export interface StartupRefusalViolation {
  code: string;
  reason: string;
  rule: string;
}

export interface RefusalCheckContext {
  capabilities: CapabilityRecord;
  hasVerifyOnlyAuthority: boolean;
  hasValidPermitVerifier: boolean;
  hasTelosPolicy: boolean;
  hasC4ActivationRecord: boolean;
  monitoringFailed: boolean;
  servingEquatedToEffects: boolean;
}

export interface PublicErrorResponse {
  ok: false;
  correlation_id: string;
  error_code: string;
  timestamp: string;
  redacted_reason: string;
  receipt_token: string;
  // Strictly forbids keys, paths, secrets, policy internals or raw grant IDs
}

export interface Grant {
  grant_id: string; // Internal ID
  principal_id: string;
  scope: string;
  issued_at: number;
  expires_at: number;
  public_key_fingerprint: string;
}

export interface RevocationRecord {
  grant_id: string;
  revoked_at: number;
  reason: string;
}

export interface VerificationCheck {
  valid: boolean;
  grant_id?: string;
  principal_id?: string;
  error_code?: string;
  redacted_reason?: string;
  revocation_freshness_ms: number;
}

export interface ReadinessFacts {
  verifier_ready: boolean;
  issuer_ready: boolean;
  serving_enabled: boolean;
  autonomous_policy_ready: boolean;
}

export interface ReadyzStatus {
  status_code: 200 | 503;
  status: 'READY' | 'NOT_READY';
  timestamp: string;
  facts: ReadinessFacts;
  serving_grant_env_present: boolean; // ORAMA_GRANT_SERVING
  summary: string;
}

export interface SealedEnvelope {
  attempt_id: string;
  command_name: string; // e.g. "inert_noop_echo", "safe_catalog_snapshot"
  parameters: Record<string, unknown>;
  payload_digest: string; // SHA-256 hex
  target_service: string;
  fencing_epoch: number;
  created_at: number;
  expires_at: number;
  is_raw_shell?: boolean; // Flag to detect forbidden raw shell strings
}

export interface ScopedHitlApproval {
  approval_id: string;
  principal_id: string;
  bound_attempt_id: string;
  bound_payload_digest: string;
  bound_target: string;
  bound_epoch: number;
  approved_at: number;
  expires_at: number;
  human_operator: string;
  single_use_consumed: boolean;
  signature: string;
}

export type EffectLedgerState =
  | 'prepared'
  | 'authorized'
  | 'dispatched'
  | 'acknowledged'
  | 'unknown'
  | 'refused';

export interface LedgerEntry {
  attempt_id: string;
  state: EffectLedgerState;
  fencing_epoch: number;
  envelope: SealedEnvelope;
  approval?: ScopedHitlApproval;
  terminal_status?: 'acknowledged' | 'unknown' | 'refused';
  dispatched_at?: number;
  terminal_at?: number;
  receipt_payload?: Record<string, unknown>;
  refusal_reason?: string;
  correlation_id: string;
}

export type DurableBoundary =
  | 'BOUNDARY_1_PREPARED'
  | 'BOUNDARY_2_AUTHORIZED'
  | 'BOUNDARY_3_DISPATCHED'
  | 'BOUNDARY_4_RECEIPT_WRITE'
  | 'BOUNDARY_5_POST_PUBLICATION';

export interface DraftGateStatus {
  id: string;
  name: string;
  description: string;
  isDraft: boolean; // Must remain explicit draft until evidence exists
  passingEvidenceCount: number;
  totalRequiredEvidence: number;
  status: 'PENDING_EVIDENCE' | 'QUALIFIED_IN_DRAFT' | 'FAIL_CLOSED';
  evidenceNotes: string[];
}

export interface DraftPRRecord {
  id: 'D0' | 'D1' | 'D2' | 'D3' | 'D4';
  repo: string;
  branch: string;
  dependsOn: string;
  closesGates: string;
  description: string;
  bodyDisclaimer: string;
  status: 'Draft PR Open (Candidate Sealed)' | 'Pending Review';
  candidateSha: string;
  registryDigest: string;
  manifestDigest: string;
}

export interface UniversalChecklistResult {
  exact_digests_pinned: boolean;
  fresh_non_editable_env: boolean;
  targeted_regression_passed: boolean;
  red_team_refusals_verified: boolean;
  serving_identity_least_privilege: boolean;
  rollback_preserves_evidence: boolean;
  draft_merge_forbidden: boolean;
  references_untouched: boolean; // #454 and #77 untouched
}

export interface AdversarialScenarioResult {
  id: string;
  title: string;
  category: 'fencing' | 'authorization' | 'crash' | 'idempotency' | 'revocation';
  passed: boolean;
  evidence: string;
  details: string;
}
