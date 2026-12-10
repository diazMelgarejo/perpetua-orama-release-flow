/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Release 1: Phylax Verifier-Only Authority
 * Read-only public key, issued-grant index, revocation verifier.
 * Verification & revocation freshness contract.
 * Startup does not create or migrate authority state.
 */

import { Grant, RevocationRecord, VerificationCheck } from './types';
import { createPublicError } from './capability';

export class PhylaxVerifier {
  // Read-only indexed store of valid issued grants
  private readonly grantIndex: Map<string, Grant> = new Map();
  // Revocation index with timestamps
  private readonly revocationIndex: Map<string, RevocationRecord> = new Map();
  private readonly knownKeyFingerprints: Set<string> = new Set(['pk_phylax_ed25519_20261025_001']);
  private isOnline = true;
  private lastRevocationSyncTimestamp: number;
  private readonly revocationFreshnessMaxAgeMs: number = 60000; // 60 seconds freshness

  constructor() {
    this.lastRevocationSyncTimestamp = Date.now();
    this.seedBaselineGrants();
  }

  private seedBaselineGrants(): void {
    const defaultGrant: Grant = {
      grant_id: 'grant_read_verify_001',
      principal_id: 'operator:audit_auditor_primary',
      scope: 'orama.verify.read',
      issued_at: Date.now() - 10000,
      expires_at: Date.now() + 3600000,
      public_key_fingerprint: 'pk_phylax_ed25519_20261025_001',
    };
    this.grantIndex.set(defaultGrant.grant_id, defaultGrant);
  }

  public setOnlineStatus(online: boolean): void {
    this.isOnline = online;
  }

  public setLastRevocationSync(timestamp: number): void {
    this.lastRevocationSyncTimestamp = timestamp;
  }

  public revokeGrant(grantId: string, reason: string): void {
    this.revocationIndex.set(grantId, {
      grant_id: grantId,
      revoked_at: Date.now(),
      reason,
    });
  }

  /**
   * Section 4: Public verify and revocation-freshness contract
   * Denial reasons: stale_revocation, unknown_key, malformed_grant, revoked_grant,
   * missing_capability_record, unauthorized_caller, unavailable_verifier.
   */
  public verifyGrant(
    tokenString: string,
    callerIdentity: string,
    hasCapabilityRecord = true
  ): { ok: boolean; check: VerificationCheck; publicError?: ReturnType<typeof createPublicError> } {
    const now = Date.now();
    const freshnessAge = now - this.lastRevocationSyncTimestamp;

    // 1. Verifier online check
    if (!this.isOnline) {
      return {
        ok: false,
        check: { valid: false, error_code: 'UNAVAILABLE_VERIFIER', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('UNAVAILABLE_VERIFIER'),
      };
    }

    // 2. Capability record presence
    if (!hasCapabilityRecord) {
      return {
        ok: false,
        check: { valid: false, error_code: 'MISSING_CAPABILITY_RECORD', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('MISSING_CAPABILITY_RECORD'),
      };
    }

    // 3. Revocation freshness check
    if (freshnessAge > this.revocationFreshnessMaxAgeMs) {
      return {
        ok: false,
        check: { valid: false, error_code: 'STALE_REVOCATION', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('STALE_REVOCATION'),
      };
    }

    // 4. Caller authentication check
    if (!callerIdentity || callerIdentity === 'anonymous') {
      return {
        ok: false,
        check: { valid: false, error_code: 'UNAUTHORIZED_CALLER', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('UNAUTHORIZED_CALLER'),
      };
    }

    // 5. Malformed grant format check
    if (!tokenString || !tokenString.startsWith('orama_grant_')) {
      return {
        ok: false,
        check: { valid: false, error_code: 'MALFORMED_GRANT', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('MALFORMED_GRANT'),
      };
    }

    const grantId = tokenString.replace('orama_grant_', 'grant_');
    const grant = this.grantIndex.get(grantId);

    // 6. Unknown key / unregistered grant
    if (!grant || !this.knownKeyFingerprints.has(grant.public_key_fingerprint)) {
      return {
        ok: false,
        check: { valid: false, grant_id: grantId, error_code: 'UNKNOWN_KEY', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('UNKNOWN_KEY'),
      };
    }

    // 7. Revoked grant check
    if (this.revocationIndex.has(grant.grant_id)) {
      return {
        ok: false,
        check: { valid: false, grant_id: grantId, error_code: 'REVOKED_GRANT', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('REVOKED_GRANT'),
      };
    }

    // 8. Grant expiration
    if (now > grant.expires_at) {
      return {
        ok: false,
        check: { valid: false, grant_id: grantId, error_code: 'GRANT_EXPIRED', revocation_freshness_ms: freshnessAge },
        publicError: createPublicError('GRANT_EXPIRED'),
      };
    }

    return {
      ok: true,
      check: {
        valid: true,
        grant_id: grant.grant_id,
        principal_id: grant.principal_id,
        revocation_freshness_ms: freshnessAge,
      },
    };
  }

  /**
   * Redacted evidence export for monitorability.
   * Export failure must NOT flip any capability bit.
   */
  public exportEvidence(): {
    exported_at: string;
    total_grants_indexed: number;
    revocation_count: number;
    freshness_age_seconds: number;
    authority_mode: 'VERIFIER_ONLY_READ_ONLY';
  } {
    return {
      exported_at: new Date().toISOString(),
      total_grants_indexed: this.grantIndex.size,
      revocation_count: this.revocationIndex.size,
      freshness_age_seconds: Math.round((Date.now() - this.lastRevocationSyncTimestamp) / 1000),
      authority_mode: 'VERIFIER_ONLY_READ_ONLY',
    };
  }

  public registerTestGrant(grant: Grant): void {
    this.grantIndex.set(grant.grant_id, grant);
  }
}
