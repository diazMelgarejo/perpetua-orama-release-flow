/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Wave 0: Capability Record, Startup Refusal Matrix, and Public Error Vocabulary.
 */

import {
  CapabilityRecord,
  DEFAULT_DENY_CAPABILITIES,
  StartupRefusalViolation,
  RefusalCheckContext,
  PublicErrorResponse,
} from './types';
import { generateCorrelationId, computeSha256 } from './cryptoUtils';

export class CapabilityEngine {
  private capabilities: CapabilityRecord;

  constructor(initial?: Partial<CapabilityRecord>) {
    // Default-deny: all bits false unless explicitly provided
    this.capabilities = {
      ...DEFAULT_DENY_CAPABILITIES,
      ...(initial || {}),
    };
  }

  public getCapabilities(): Readonly<CapabilityRecord> {
    return Object.freeze({ ...this.capabilities });
  }

  public setCapability(key: keyof CapabilityRecord, value: boolean): void {
    this.capabilities[key] = value;
  }

  public resetToDefaultDeny(): void {
    this.capabilities = { ...DEFAULT_DENY_CAPABILITIES };
  }

  /**
   * Refuse before dispatch, at startup, for all forbidden states.
   * Section 3: Startup refusal matrix
   */
  public evaluateStartupRefusal(ctx: RefusalCheckContext): StartupRefusalViolation[] {
    const violations: StartupRefusalViolation[] = [];

    // 1. Serving without a verify-only authority
    if (ctx.capabilities.serving && !ctx.hasVerifyOnlyAuthority) {
      violations.push({
        code: 'REFUSE_SERVING_WITHOUT_VERIFIER',
        reason: 'Serving capability requested but verify-only authority is absent or not initialized.',
        rule: 'serving without a verify-only authority',
      });
    }

    // 2. Effects without a valid permit verifier
    if (ctx.capabilities.effects && !ctx.hasValidPermitVerifier) {
      violations.push({
        code: 'REFUSE_EFFECTS_WITHOUT_PERMIT_VERIFIER',
        reason: 'Effects capability bit requested but valid permit verifier is unavailable.',
        rule: 'effects without a valid permit verifier',
      });
    }

    // 3. Transport without Telos policy
    if (ctx.capabilities.transport && !ctx.hasTelosPolicy) {
      violations.push({
        code: 'REFUSE_TRANSPORT_WITHOUT_TELOS_POLICY',
        reason: 'Transport capability enabled but Telos local egress and TLS policy is unconfigured.',
        rule: 'transport without Telos policy',
      });
    }

    // 4. Autonomy without the C4 activation record
    if (ctx.capabilities.autonomous_settlement && !ctx.hasC4ActivationRecord) {
      violations.push({
        code: 'REFUSE_AUTONOMY_WITHOUT_C4_RECORD',
        reason: 'Autonomous settlement bit requested but C4 activation record does not exist (strictly out of scope for Release 2).',
        rule: 'autonomy without the C4 activation record',
      });
    }

    // 5. Any combination that turns a monitoring failure into a permission
    if (ctx.monitoringFailed) {
      violations.push({
        code: 'REFUSE_MONITORING_FAILURE_TO_PERMISSION',
        reason: 'Monitoring/export failure detected. Monitoring failure must never flip capability or permit dispatch.',
        rule: 'any combination that turns a monitoring failure into a permission',
      });
    }

    // 6. Any combination that treats serving=true as effects=true
    if (ctx.servingEquatedToEffects || (ctx.capabilities.serving && ctx.capabilities.effects)) {
      // In Release 0–2, serving=true never grants effects=true; effects must remain default-deny
      violations.push({
        code: 'REFUSE_SERVING_EQUATED_TO_EFFECTS',
        reason: 'Serving capability cannot be conflated with effects capability. Effects bit must stay deny.',
        rule: 'any combination that treats serving=true as effects=true',
      });
    }

    return violations;
  }
}

/**
 * Section 3: Public error vocabulary
 * Freeze this before any endpoint is exposed. Stable correlation and receipt fields only.
 * Responses must not leak grant identifiers, keys, paths, or policy internals.
 */
export const PUBLIC_ERROR_MAP: Record<string, string> = {
  STALE_REVOCATION: 'The authorization index freshness check failed or was expired.',
  UNKNOWN_KEY: 'The credential authority key was unrecognized.',
  MALFORMED_GRANT: 'The provided authorization grant token failed syntactic validation.',
  REVOKED_GRANT: 'The grant has been durably revoked.',
  MISSING_CAPABILITY_RECORD: 'The execution capability record is missing or revoked.',
  UNAUTHORIZED_CALLER: 'Caller lacks permission to access the local serving surface.',
  UNAVAILABLE_VERIFIER: 'Verification authority is offline or unreachable.',
  EGRESS_FORBIDDEN: 'Outbound network transport is denied by local fail-closed policy.',
  EPOCH_CONFLICT: 'Fencing epoch is stale or concurrent mutation was detected.',
  PAYLOAD_TAMPERED: 'The bound execution digest does not match the sealed envelope payload.',
  GRANT_EXPIRED: 'The authorization grant or HITL approval has expired.',
  UNSUPPORTED_SHELL_COMMAND: 'Arbitrary shell execution is forbidden. Only sealed envelopes are accepted.',
  DUPLICATE_ATTEMPT_ID: 'Effect attempt identity has already been processed or committed.',
  OPERATOR_EMERGENCY_STOP: 'Operator emergency stop is currently active. Dispatch refused.',
};

export function createPublicError(
  errorCode: string,
  internalContext?: Record<string, unknown>
): PublicErrorResponse {
  const correlationId = generateCorrelationId('err');
  const safeMessage = PUBLIC_ERROR_MAP[errorCode] || 'A safe fail-closed verification error occurred.';
  const receiptToken = computeSha256({
    code: errorCode,
    corr: correlationId,
    salt: 'orama_r0_r2_safe_receipt',
  }).substring(0, 24);

  // Note: internalContext is strictly discarded/redacted from public return
  return {
    ok: false,
    correlation_id: correlationId,
    error_code: errorCode,
    timestamp: new Date().toISOString(),
    redacted_reason: safeMessage,
    receipt_token: `rcpt_${receiptToken}`,
  };
}
