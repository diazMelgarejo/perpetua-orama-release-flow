/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Release 1: Telos Fail-Closed Transport Policy
 * Endpoint exposure, local allowlist, egress deny, stable 503 readiness code,
 * TLS/bearer redirect constraints, trust_env=False.
 */

import { createPublicError } from './capability';

export interface EgressCheckResult {
  allowed: boolean;
  target_host: string;
  error_code?: string;
  public_error?: ReturnType<typeof createPublicError>;
}

export class TelosPolicyEngine {
  private readonly localAllowlist: Set<string> = new Set([
    'localhost',
    '127.0.0.1',
    '::1',
    '0.0.0.0',
  ]);

  private trustEnv = false; // Environment proxy trust stays off

  public getTrustEnv(): boolean {
    return this.trustEnv;
  }

  /**
   * Section 4 (D3): Egress deny. Allowlist is local and explicit. No provider host.
   */
  public evaluateEgress(targetUrlString: string): EgressCheckResult {
    try {
      const url = new URL(targetUrlString);
      const hostname = url.hostname.toLowerCase();

      if (!this.localAllowlist.has(hostname)) {
        return {
          allowed: false,
          target_host: hostname,
          error_code: 'EGRESS_FORBIDDEN',
          public_error: createPublicError('EGRESS_FORBIDDEN'),
        };
      }

      return {
        allowed: true,
        target_host: hostname,
      };
    } catch {
      return {
        allowed: false,
        target_host: 'invalid_url',
        error_code: 'EGRESS_FORBIDDEN',
        public_error: createPublicError('EGRESS_FORBIDDEN'),
      };
    }
  }

  /**
   * Section 4 (D3): Bearer-bearing redirects require TLS.
   */
  public validateRedirect(targetUrl: string, hasBearerToken: boolean): { allowed: boolean; reason?: string } {
    try {
      const url = new URL(targetUrl);
      if (hasBearerToken && url.protocol !== 'https:' && url.hostname !== 'localhost') {
        return {
          allowed: false,
          reason: 'Bearer-bearing redirects strictly require TLS (https:)',
        };
      }
      return { allowed: true };
    } catch {
      return { allowed: false, reason: 'Malformed redirect destination' };
    }
  }

  public isLocalHost(host: string): boolean {
    return this.localAllowlist.has(host.toLowerCase());
  }
}
