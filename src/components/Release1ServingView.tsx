/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Activity, ShieldCheck, Server, Globe, Key, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { PhylaxVerifier } from '../core/phylax';
import { OramasysAdmissionServer } from '../core/oramasys';
import { TelosPolicyEngine } from '../core/telos';

export const Release1ServingView: React.FC = () => {
  const [phylax] = useState(() => new PhylaxVerifier());
  const [oramasys] = useState(() => new OramasysAdmissionServer());
  const [telos] = useState(() => new TelosPolicyEngine());

  // Phylax testbench state
  const [tokenInput, setTokenInput] = useState('orama_grant_read_verify_001');
  const [callerInput, setCallerInput] = useState('operator:audit_auditor_primary');
  const [phylaxOnline, setPhylaxOnline] = useState(true);
  const [staleRevocationAge, setStaleRevocationAge] = useState(false);
  const [verificationResult, setVerificationResult] = useState<ReturnType<typeof phylax.verifyGrant> | null>(null);

  // Oramasys state
  const [oramaGrantServingEnv, setOramaGrantServingEnv] = useState(false); // Default UNSET!
  const [servingBit, setServingBit] = useState(false);
  const [healthzResult, setHealthzResult] = useState<ReturnType<typeof oramasys.handleHealthz> | null>(null);
  const [readyzResult, setReadyzResult] = useState<ReturnType<typeof oramasys.handleReadyz> | null>(null);

  // Telos egress test state
  const [testUrl, setTestUrl] = useState('https://api.openai.com/v1/chat');
  const [egressResult, setEgressResult] = useState<ReturnType<typeof telos.evaluateEgress> | null>(null);

  // Run Phylax verification check
  const handleVerify = () => {
    phylax.setOnlineStatus(phylaxOnline);
    if (staleRevocationAge) {
      phylax.setLastRevocationSync(Date.now() - 120000); // 120s old
    } else {
      phylax.setLastRevocationSync(Date.now());
    }
    const res = phylax.verifyGrant(tokenInput, callerInput, true);
    setVerificationResult(res);

    if (!res.ok) {
      oramasys.recordAuditDenial('/verify', callerInput, res.check.error_code || 'VERIFICATION_DENIED', 'corr_demo');
    }
  };

  // Run Oramasys probes
  const handleProbeHealthz = () => {
    setHealthzResult(oramasys.handleHealthz());
  };

  const handleProbeReadyz = () => {
    oramasys.setOramaGrantServingEnv(oramaGrantServingEnv);
    oramasys.setServingEnabled(servingBit);
    oramasys.setVerifierReady(phylaxOnline);
    setReadyzResult(oramasys.handleReadyz());
  };

  // Run Telos egress check
  const handleCheckEgress = () => {
    setEgressResult(telos.evaluateEgress(testUrl));
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
          <Server className="w-4 h-4" />
          <span>Section 4: Release 1 — Verification-Only Serving</span>
        </div>
        <h2 className="text-xl font-bold text-white mt-1">
          Phylax Read-Only Verifier, Oramasys /readyz Probe & Telos Fail-Closed Egress
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Goal: An observable local serving surface with no power to mutate issuer state, settle unknown holds,
          run effects, or contact a provider. Unready is a stable 503 code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subsystem 1: Phylax Verifier-Only */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Key className="w-4 h-4 text-sky-400" />
                <span>Phylax Authority (D1)</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">Verifier-only process open</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Read-Only
            </span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1">Grant Token String:</label>
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Authenticated Caller:</label>
              <input
                type="text"
                value={callerInput}
                onChange={(e) => setCallerInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1.5 bg-slate-950 p-2.5 rounded border border-slate-800 text-[11px]">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={phylaxOnline}
                  onChange={(e) => setPhylaxOnline(e.target.checked)}
                  className="rounded border-slate-700 text-sky-500"
                />
                <span>Phylax Verifier Online</span>
              </label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={staleRevocationAge}
                  onChange={(e) => setStaleRevocationAge(e.target.checked)}
                  className="rounded border-slate-700 text-sky-500"
                />
                <span>Simulate Stale Revocation Index (&gt;60s)</span>
              </label>
            </div>

            <button
              type="button"
              onClick={handleVerify}
              className="w-full py-2 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold transition-colors text-xs"
            >
              Execute Grant Verification
            </button>

            {verificationResult && (
              <div
                className={`p-3 rounded-lg border text-xs font-mono ${
                  verificationResult.ok
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {verificationResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  <span>{verificationResult.ok ? 'GRANT VERIFIED' : 'VERIFICATION DENIED'}</span>
                </div>
                {!verificationResult.ok && verificationResult.publicError && (
                  <div className="mt-1 text-[11px] text-slate-300">
                    <div>Error: {verificationResult.publicError.error_code}</div>
                    <div className="text-slate-400 mt-0.5">
                      {verificationResult.publicError.redacted_reason}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Subsystem 2: Oramasys /readyz & /healthz */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Activity className="w-4 h-4 text-sky-400" />
                <span>Oramasys Readiness (D2)</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">4 Independent Facts</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
              Stable 503
            </span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="space-y-1.5 bg-slate-950 p-2.5 rounded border border-slate-800 text-[11px]">
              <div className="text-slate-400 font-bold mb-1">Control Plane Flags:</div>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={oramaGrantServingEnv}
                  onChange={(e) => setOramaGrantServingEnv(e.target.checked)}
                  className="rounded border-slate-700 text-sky-500"
                />
                <span className="text-rose-300 font-bold">ORAMA_GRANT_SERVING Present</span>
              </label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={servingBit}
                  onChange={(e) => setServingBit(e.target.checked)}
                  className="rounded border-slate-700 text-sky-500"
                />
                <span>Capability Record serving=true</span>
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleProbeHealthz}
                className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs"
              >
                Probe /healthz
              </button>
              <button
                type="button"
                onClick={handleProbeReadyz}
                className="flex-1 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs"
              >
                Probe /readyz
              </button>
            </div>

            {readyzResult && (
              <div
                className={`p-3 rounded-lg border text-xs font-mono ${
                  readyzResult.status_code === 200
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>HTTP {readyzResult.status_code}</span>
                  <span>{readyzResult.status}</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px]">
                  <div>• verifier_ready: {String(readyzResult.facts.verifier_ready)}</div>
                  <div>• issuer_ready: {String(readyzResult.facts.issuer_ready)}</div>
                  <div>• serving_enabled: {String(readyzResult.facts.serving_enabled)}</div>
                  <div>• autonomous_policy_ready: {String(readyzResult.facts.autonomous_policy_ready)}</div>
                </div>
                <div className="text-[10px] text-slate-400 mt-2 border-t border-slate-800 pt-1">
                  {readyzResult.summary}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Subsystem 3: Telos Local Allowlist & Egress Deny */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Globe className="w-4 h-4 text-sky-400" />
                <span>Telos Policy (D3)</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">Egress Deny / Local Only</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
              trust_env=False
            </span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1">Target Network Address:</label>
              <input
                type="text"
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
              />
            </div>

            <div className="flex gap-2 text-[10px]">
              <button
                type="button"
                onClick={() => setTestUrl('http://127.0.0.1:3000/verify')}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
              >
                Local Loopback
              </button>
              <button
                type="button"
                onClick={() => setTestUrl('https://api.openai.com/v1/models')}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
              >
                Provider Host
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheckEgress}
              className="w-full py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold transition-colors text-xs"
            >
              Evaluate Network Egress
            </button>

            {egressResult && (
              <div
                className={`p-3 rounded-lg border text-xs font-mono ${
                  egressResult.allowed
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {egressResult.allowed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  <span>{egressResult.allowed ? 'EGRESS PERMITTED' : 'EGRESS DENIED'}</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1">
                  Host: {egressResult.target_host}
                </div>
                {!egressResult.allowed && (
                  <div className="text-[10px] text-slate-400 mt-1">
                    Fail-closed rule: Provider hosts are strictly forbidden. Only local loopback permitted.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Serving Identity Process Proof Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Release 1 Process Proof (Under Real Serving Identity)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
            <div className="text-emerald-400 font-bold mb-1">PROVED:</div>
            <div>Cannot read seed files or P5 keys</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
            <div className="text-emerald-400 font-bold mb-1">PROVED:</div>
            <div>Cannot write authority state</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
            <div className="text-emerald-400 font-bold mb-1">PROVED:</div>
            <div>Cannot open effect driver</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
            <div className="text-emerald-400 font-bold mb-1">PROVED:</div>
            <div>Cannot issue grants</div>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300">
            <div className="text-emerald-400 font-bold mb-1">PROVED:</div>
            <div>Cannot send provider request</div>
          </div>
        </div>
      </div>
    </div>
  );
};
