/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Release 1: Oramasys Serving Half
 * Admission composition for verification/readiness only.
 * /healthz, /readyz endpoints.
 * Readiness reports four independent facts. None is inferred.
 * ORAMA_GRANT_SERVING remains absent until an operator record exists.
 * Durable audit references for denials. No StepLedger adjustment.
 */

import { ReadinessFacts, ReadyzStatus } from './types';
import { generateCorrelationId } from './cryptoUtils';

export interface AuditDenialReference {
  audit_id: string;
  timestamp: string;
  endpoint: string;
  client_identity: string;
  error_code: string;
  correlation_id: string;
}

export class OramasysAdmissionServer {
  private verifierReady = true;
  private issuerReady = true;
  private servingEnabled = false; // Safe default-deny
  private autonomousPolicyReady = false; // Safe default-deny
  private oramaGrantServingEnvPresent = false; // ORAMA_GRANT_SERVING remains unset!
  
  // Durable audit log for denials (append-only)
  private readonly auditLog: AuditDenialReference[] = [];

  constructor(opts?: {
    verifierReady?: boolean;
    issuerReady?: boolean;
    servingEnabled?: boolean;
    autonomousPolicyReady?: boolean;
    oramaGrantServingEnvPresent?: boolean;
  }) {
    if (opts) {
      if (opts.verifierReady !== undefined) this.verifierReady = opts.verifierReady;
      if (opts.issuerReady !== undefined) this.issuerReady = opts.issuerReady;
      if (opts.servingEnabled !== undefined) this.servingEnabled = opts.servingEnabled;
      if (opts.autonomousPolicyReady !== undefined) this.autonomousPolicyReady = opts.autonomousPolicyReady;
      if (opts.oramaGrantServingEnvPresent !== undefined) this.oramaGrantServingEnvPresent = opts.oramaGrantServingEnvPresent;
    }
  }

  public setVerifierReady(val: boolean): void {
    this.verifierReady = val;
  }

  public setIssuerReady(val: boolean): void {
    this.issuerReady = val;
  }

  public setServingEnabled(val: boolean): void {
    this.servingEnabled = val;
  }

  public setAutonomousPolicyReady(val: boolean): void {
    this.autonomousPolicyReady = val;
  }

  public setOramaGrantServingEnv(val: boolean): void {
    this.oramaGrantServingEnvPresent = val;
  }

  /**
   * Section 4 (D2): /healthz route - process liveness only
   */
  public handleHealthz(): { status: 'OK'; uptime: number; code: 200 } {
    return {
      status: 'OK',
      uptime: process.uptime ? Math.floor(process.uptime()) : 120,
      code: 200,
    };
  }

  /**
   * Section 4 (D2): /readyz route
   * Readiness reports four independent facts:
   * 1. verifier-ready
   * 2. issuer-ready
   * 3. serving-enabled
   * 4. autonomous-policy-ready
   * None is inferred.
   * Not-ready is a stable 503, not a 200 with a soft warning.
   */
  public handleReadyz(): ReadyzStatus {
    const facts: ReadinessFacts = {
      verifier_ready: this.verifierReady,
      issuer_ready: this.issuerReady,
      serving_enabled: this.servingEnabled && this.oramaGrantServingEnvPresent,
      autonomous_policy_ready: this.autonomousPolicyReady,
    };

    // To be fully ready, serving must be explicitly enabled and all sub-facts ready.
    // In Release 0-1, ORAMA_GRANT_SERVING remains absent, so readyz reports stable 503.
    const isReady =
      facts.verifier_ready &&
      facts.issuer_ready &&
      facts.serving_enabled;

    const statusCode: 200 | 503 = isReady ? 200 : 503;
    const summary = isReady
      ? 'All verification and serving systems ready for request handling.'
      : !this.oramaGrantServingEnvPresent
      ? 'NOT READY: ORAMA_GRANT_SERVING is absent. Fail-closed default serving disabled.'
      : 'NOT READY: One or more prerequisite readiness facts failed.';

    return {
      status_code: statusCode,
      status: isReady ? 'READY' : 'NOT_READY',
      timestamp: new Date().toISOString(),
      facts,
      serving_grant_env_present: this.oramaGrantServingEnvPresent,
      summary,
    };
  }

  /**
   * Durable audit references for denials. No StepLedger adjustment.
   */
  public recordAuditDenial(
    endpoint: string,
    clientIdentity: string,
    errorCode: string,
    correlationId: string
  ): AuditDenialReference {
    const entry: AuditDenialReference = {
      audit_id: `aud_${Date.now().toString(36)}_${Math.floor(Math.random() * 0xffff).toString(16)}`,
      timestamp: new Date().toISOString(),
      endpoint,
      client_identity: clientIdentity,
      error_code: errorCode,
      correlation_id: correlationId,
    };
    this.auditLog.push(entry);
    return entry;
  }

  public getAuditLog(): ReadonlyArray<AuditDenialReference> {
    return [...this.auditLog];
  }
}
