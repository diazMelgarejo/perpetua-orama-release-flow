/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Comprehensive Unit Tests for Orama Releases 0–2.
 * Verified with node:test and node:assert/strict.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { CapabilityEngine, createPublicError } from './capability';
import { PhylaxVerifier } from './phylax';
import { TelosPolicyEngine } from './telos';
import { OramasysAdmissionServer } from './oramasys';
import { TrustedCompositionAdapter } from './compositionAdapter';
import { runAllAdversarialTests } from './adversarialTests';
import { DEFAULT_DENY_CAPABILITIES } from './types';

test('Wave 0: Capability record defaults to strict default-deny', () => {
  const engine = new CapabilityEngine();
  const caps = engine.getCapabilities();

  assert.equal(caps.serving, false);
  assert.equal(caps.effects, false);
  assert.equal(caps.transport, false);
  assert.equal(caps.continuation, false);
  assert.equal(caps.autonomous_settlement, false);
});

test('Wave 0: Startup Refusal Matrix catches all forbidden states before dispatch', () => {
  const engine = new CapabilityEngine();

  // Test 1: serving without verify-only authority
  const v1 = engine.evaluateStartupRefusal({
    capabilities: { ...DEFAULT_DENY_CAPABILITIES, serving: true },
    hasVerifyOnlyAuthority: false,
    hasValidPermitVerifier: false,
    hasTelosPolicy: false,
    hasC4ActivationRecord: false,
    monitoringFailed: false,
    servingEquatedToEffects: false,
  });
  assert.ok(v1.some(v => v.code === 'REFUSE_SERVING_WITHOUT_VERIFIER'));

  // Test 2: effects without permit verifier
  const v2 = engine.evaluateStartupRefusal({
    capabilities: { ...DEFAULT_DENY_CAPABILITIES, effects: true },
    hasVerifyOnlyAuthority: true,
    hasValidPermitVerifier: false,
    hasTelosPolicy: true,
    hasC4ActivationRecord: false,
    monitoringFailed: false,
    servingEquatedToEffects: false,
  });
  assert.ok(v2.some(v => v.code === 'REFUSE_EFFECTS_WITHOUT_PERMIT_VERIFIER'));

  // Test 3: transport without Telos policy
  const v3 = engine.evaluateStartupRefusal({
    capabilities: { ...DEFAULT_DENY_CAPABILITIES, transport: true },
    hasVerifyOnlyAuthority: true,
    hasValidPermitVerifier: true,
    hasTelosPolicy: false,
    hasC4ActivationRecord: false,
    monitoringFailed: false,
    servingEquatedToEffects: false,
  });
  assert.ok(v3.some(v => v.code === 'REFUSE_TRANSPORT_WITHOUT_TELOS_POLICY'));

  // Test 4: autonomy without C4 record
  const v4 = engine.evaluateStartupRefusal({
    capabilities: { ...DEFAULT_DENY_CAPABILITIES, autonomous_settlement: true },
    hasVerifyOnlyAuthority: true,
    hasValidPermitVerifier: true,
    hasTelosPolicy: true,
    hasC4ActivationRecord: false,
    monitoringFailed: false,
    servingEquatedToEffects: false,
  });
  assert.ok(v4.some(v => v.code === 'REFUSE_AUTONOMY_WITHOUT_C4_RECORD'));

  // Test 5: monitoring failure turned into permission
  const v5 = engine.evaluateStartupRefusal({
    capabilities: { ...DEFAULT_DENY_CAPABILITIES },
    hasVerifyOnlyAuthority: true,
    hasValidPermitVerifier: true,
    hasTelosPolicy: true,
    hasC4ActivationRecord: false,
    monitoringFailed: true,
    servingEquatedToEffects: false,
  });
  assert.ok(v5.some(v => v.code === 'REFUSE_MONITORING_FAILURE_TO_PERMISSION'));

  // Test 6: serving=true treated as effects=true
  const v6 = engine.evaluateStartupRefusal({
    capabilities: { ...DEFAULT_DENY_CAPABILITIES, serving: true, effects: true },
    hasVerifyOnlyAuthority: true,
    hasValidPermitVerifier: true,
    hasTelosPolicy: true,
    hasC4ActivationRecord: false,
    monitoringFailed: false,
    servingEquatedToEffects: true,
  });
  assert.ok(v6.some(v => v.code === 'REFUSE_SERVING_EQUATED_TO_EFFECTS'));
});

test('Wave 0: Public Error Vocabulary redacts secrets and internal details', () => {
  const err = createPublicError('EPOCH_CONFLICT', { secretKey: 'top_secret_123', internalPath: '/etc/shadow' });
  assert.equal(err.ok, false);
  assert.equal(err.error_code, 'EPOCH_CONFLICT');
  assert.ok(err.correlation_id.startsWith('err_'));
  assert.ok(err.receipt_token.startsWith('rcpt_'));
  assert.ok(!JSON.stringify(err).includes('top_secret_123'));
  assert.ok(!JSON.stringify(err).includes('/etc/shadow'));
});

test('Release 1: Phylax verifier verifies valid grants and redacts denial reasons', () => {
  const phylax = new PhylaxVerifier();

  // Valid grant
  const resValid = phylax.verifyGrant('orama_grant_read_verify_001', 'operator:audit_auditor_primary');
  assert.equal(resValid.ok, true);
  assert.equal(resValid.check.valid, true);

  // Unknown key / malformed
  const resMalformed = phylax.verifyGrant('invalid_token_prefix', 'operator:audit_auditor_primary');
  assert.equal(resMalformed.ok, false);
  assert.equal(resMalformed.check.error_code, 'MALFORMED_GRANT');

  // Stale revocation check
  phylax.setLastRevocationSync(Date.now() - 120000); // 2 minutes ago
  const resStale = phylax.verifyGrant('orama_grant_read_verify_001', 'operator:audit_auditor_primary');
  assert.equal(resStale.ok, false);
  assert.equal(resStale.check.error_code, 'STALE_REVOCATION');
});

test('Release 1: Telos blocks external egress and enforces local allowlist', () => {
  const telos = new TelosPolicyEngine();

  const localRes = telos.evaluateEgress('http://localhost:3000/readyz');
  assert.equal(localRes.allowed, true);

  const providerRes = telos.evaluateEgress('https://api.openai.com/v1/chat');
  assert.equal(providerRes.allowed, false);
  assert.equal(providerRes.error_code, 'EGRESS_FORBIDDEN');

  // TLS bearer redirect check
  const insecureRedirect = telos.validateRedirect('http://external-host.com/callback', true);
  assert.equal(insecureRedirect.allowed, false);
});

test('Release 1: Oramasys /readyz reports 4 independent facts and returns stable 503 by default', () => {
  const oramasys = new OramasysAdmissionServer({
    verifierReady: true,
    issuerReady: true,
    servingEnabled: true,
    autonomousPolicyReady: false,
    oramaGrantServingEnvPresent: false, // Unset by default!
  });

  const readyz = oramasys.handleReadyz();
  assert.equal(readyz.status_code, 503);
  assert.equal(readyz.status, 'NOT_READY');
  assert.equal(readyz.facts.verifier_ready, true);
  assert.equal(readyz.facts.issuer_ready, true);
  assert.equal(readyz.facts.serving_enabled, false);
});

test('Release 2: Trusted Composition Adapter enforces sealed envelopes and refuses raw shell', () => {
  const phylax = new PhylaxVerifier();
  const adapter = new TrustedCompositionAdapter(phylax, { ...DEFAULT_DENY_CAPABILITIES, effects: true });

  const rawShellAttempt = adapter.prepareEnvelope(
    'att_raw_01',
    'sh -c "rm -rf /"',
    {},
    'target_alpha',
    100,
    300,
    true
  );
  assert.equal(rawShellAttempt.ok, false);
  assert.equal(rawShellAttempt.error?.error_code, 'UNSUPPORTED_SHELL_COMMAND');
});

test('Release 2: Two-Phase Verification catches post-approval payload tampering', () => {
  const phylax = new PhylaxVerifier();
  const adapter = new TrustedCompositionAdapter(phylax, { ...DEFAULT_DENY_CAPABILITIES, effects: true });

  adapter.prepareEnvelope('att_tamper_unit', 'inert_noop', { count: 1 }, 'target_alpha', 100);
  adapter.bindHitlApproval('att_tamper_unit', 'operator:audit_auditor_primary', 'operator_bob');

  // Tamper parameters
  const tamperedEnv = {
    ...adapter.getLedgerEntry('att_tamper_unit')!.envelope,
    parameters: { count: 99999 },
  };

  const dispatchRes = adapter.dispatchEffect('att_tamper_unit', tamperedEnv);
  assert.equal(dispatchRes.ok, false);
  assert.equal(dispatchRes.error?.error_code, 'PAYLOAD_TAMPERED');
});

test('Release 2: Crash at boundary 3 reconciles to UNKNOWN (never silent rollback)', () => {
  const phylax = new PhylaxVerifier();
  const adapter = new TrustedCompositionAdapter(phylax, { ...DEFAULT_DENY_CAPABILITIES, effects: true });

  adapter.prepareEnvelope('att_crash_unit', 'inert_noop', {}, 'target_alpha', 100);
  adapter.bindHitlApproval('att_crash_unit', 'operator:audit_auditor_primary', 'operator_bob');
  const env = adapter.getLedgerEntry('att_crash_unit')!.envelope;

  adapter.setCrashInjection('BOUNDARY_3_DISPATCHED');
  assert.throws(() => {
    adapter.dispatchEffect('att_crash_unit', env);
  }, /CRASH_SIMULATION_BOUNDARY_3_DISPATCHED/);

  const entry = adapter.reconcileAfterCrash('att_crash_unit');
  assert.equal(entry.state, 'unknown');
  assert.equal(entry.terminal_status, 'unknown');
});

test('Release 2: All 13 Adversarial Tests pass successfully', () => {
  const results = runAllAdversarialTests();
  assert.equal(results.length, 13);
  for (const r of results) {
    assert.equal(r.passed, true, `Adversarial scenario ${r.id} (${r.title}) failed: ${r.evidence}`);
  }
});
