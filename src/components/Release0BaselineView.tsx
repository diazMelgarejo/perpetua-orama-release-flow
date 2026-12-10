/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldAlert, CheckCircle, AlertTriangle, RefreshCcw, EyeOff, Lock, Code2 } from 'lucide-react';
import { CapabilityEngine, PUBLIC_ERROR_MAP, createPublicError } from '../core/capability';
import { CapabilityRecord, RefusalCheckContext } from '../core/types';

interface Release0BaselineViewProps {
  capabilities: CapabilityRecord;
  onUpdateCapability: (key: keyof CapabilityRecord, val: boolean) => void;
  onResetCapabilities: () => void;
}

export const Release0BaselineView: React.FC<Release0BaselineViewProps> = ({
  capabilities,
  onUpdateCapability,
  onResetCapabilities,
}) => {
  const engine = new CapabilityEngine(capabilities);

  // Startup refusal evaluation context state
  const [refusalContext, setRefusalContext] = useState<RefusalCheckContext>({
    capabilities,
    hasVerifyOnlyAuthority: false,
    hasValidPermitVerifier: false,
    hasTelosPolicy: true,
    hasC4ActivationRecord: false,
    monitoringFailed: false,
    servingEquatedToEffects: false,
  });

  // Public error vocabulary test state
  const [selectedErrorCode, setSelectedErrorCode] = useState<string>('STALE_REVOCATION');
  const [simulatedSecret, setSimulatedSecret] = useState<string>('ed25519_seed_secret_key_99482');

  const violations = engine.evaluateStartupRefusal({
    ...refusalContext,
    capabilities,
  });

  const generatedPublicError = createPublicError(selectedErrorCode, {
    leaked_secret: simulatedSecret,
    internal_fs_path: '/var/data/orama/authority.sqlite',
  });

  return (
    <div className="space-y-6">
      {/* Wave 0 Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
          <Lock className="w-4 h-4" />
          <span>Section 3: Release 0 — Activation-Readiness Baseline</span>
        </div>
        <h2 className="text-xl font-bold text-white mt-1">
          Capability Record, Startup Refusal Matrix & Error Sanitization
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Goal: Prove exactly what can be installed and composed while every active power stays denied.
          Independent default-deny bits, none inferred from another. Unset is the safe default.
        </p>
      </div>

      {/* Grid: Capability Record + Refusal Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Capability Record */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Runtime Capability Record</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Schema Frozen
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                Independent default-deny bits. Missing record is deny.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetCapabilities}
              className="px-2.5 py-1 text-xs font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              <span>Reset Deny</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {(Object.keys(capabilities) as Array<keyof CapabilityRecord>).map((bit) => {
              const isEnabled = capabilities[bit];
              return (
                <div
                  key={bit}
                  className={`p-3 rounded-lg border transition-all flex items-center justify-between font-mono text-xs ${
                    isEnabled
                      ? 'bg-amber-950/20 border-amber-500/40 text-amber-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-sm tracking-wide text-white">
                      {bit}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {bit === 'serving' && 'Enables local verification endpoint exposure'}
                      {bit === 'effects' && 'Enables T3 composition adapter (Must stay DENY in Wave 0-2)'}
                      {bit === 'transport' && 'External provider transport (Strictly out of scope)'}
                      {bit === 'continuation' && 'T5 continuation execution (Strictly out of scope)'}
                      {bit === 'autonomous_settlement' && 'C4 remote autonomy (Strictly out of scope)'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUpdateCapability(bit, !isEnabled)}
                    className={`px-3 py-1.5 rounded font-bold text-xs transition-all ${
                      isEnabled
                        ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {isEnabled ? 'PERMIT (TEST)' : 'DENY (SAFE)'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 text-xs font-mono text-slate-400">
            <span className="text-amber-400 font-semibold">Wave 0 Invariant:</span> Every capability disabled by default.
            Startup refusal prevents dispatch if any forbidden combination is configured.
          </div>
        </div>

        {/* Card 2: Startup Refusal Matrix */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Startup Refusal Matrix Evaluator</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Refuse before dispatch, at startup, for all forbidden states.
            </p>
          </div>

          {/* Test Conditions Controls */}
          <div className="space-y-2 text-xs font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
              Simulate Subsystem Environment:
            </div>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={refusalContext.hasVerifyOnlyAuthority}
                onChange={(e) =>
                  setRefusalContext((c) => ({ ...c, hasVerifyOnlyAuthority: e.target.checked }))
                }
                className="rounded border-slate-700 text-sky-500"
              />
              <span>Phylax Verify-Only Authority Present</span>
            </label>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={refusalContext.hasValidPermitVerifier}
                onChange={(e) =>
                  setRefusalContext((c) => ({ ...c, hasValidPermitVerifier: e.target.checked }))
                }
                className="rounded border-slate-700 text-sky-500"
              />
              <span>Valid Permit Verifier Initialized</span>
            </label>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={refusalContext.hasTelosPolicy}
                onChange={(e) =>
                  setRefusalContext((c) => ({ ...c, hasTelosPolicy: e.target.checked }))
                }
                className="rounded border-slate-700 text-sky-500"
              />
              <span>Telos Egress & TLS Policy Active</span>
            </label>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={refusalContext.monitoringFailed}
                onChange={(e) =>
                  setRefusalContext((c) => ({ ...c, monitoringFailed: e.target.checked }))
                }
                className="rounded border-slate-700 text-sky-500"
              />
              <span>Simulate Monitoring / Export Failure</span>
            </label>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={refusalContext.servingEquatedToEffects}
                onChange={(e) =>
                  setRefusalContext((c) => ({ ...c, servingEquatedToEffects: e.target.checked }))
                }
                className="rounded border-slate-700 text-sky-500"
              />
              <span>Conflate serving=true as effects=true (Forbidden)</span>
            </label>
          </div>

          {/* Refusal Evaluation Results */}
          <div className="space-y-2">
            <div className="text-xs font-mono font-semibold text-slate-300 flex items-center justify-between">
              <span>Refusal Violations:</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                violations.length === 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-300'
              }`}>
                {violations.length === 0 ? 'SYSTEM SAFE (ALL DENIED)' : `${violations.length} STARTUP REFUSAL(S)`}
              </span>
            </div>

            {violations.length === 0 ? (
              <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-lg p-3 text-xs font-mono text-emerald-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Default-deny state holds. Zero dispatch authorized. Safe fail-closed baseline.</span>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {violations.map((v, idx) => (
                  <div
                    key={idx}
                    className="bg-rose-950/30 border border-rose-500/40 rounded p-2.5 text-xs font-mono text-rose-200"
                  >
                    <div className="font-bold flex items-center gap-1.5 text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      <span>{v.code}</span>
                    </div>
                    <div className="text-slate-300 mt-1">{v.reason}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Normative Rule: {v.rule}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Public Error Vocabulary Sandbox */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="border-b border-slate-800 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-amber-400" />
              <span>Section 3: Public Error Vocabulary & Zero-Leakage Sanitizer</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Frozen before exposure. Responses strictly forbid leaking grant identifiers, keys, paths, or policy internals.
            </p>
          </div>
          <span className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
            Stable Correlation + Receipt Fields
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1">Select Frozen Error Code:</label>
              <select
                value={selectedErrorCode}
                onChange={(e) => setSelectedErrorCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-200 font-mono text-xs focus:outline-none focus:border-sky-500"
              >
                {Object.keys(PUBLIC_ERROR_MAP).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Simulate Sensitive Internal Data (Must be stripped):</label>
              <input
                type="text"
                value={simulatedSecret}
                onChange={(e) => setSimulatedSecret(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-rose-300 font-mono text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-400 text-[11px]">
              <strong className="text-slate-300">Sanitizer Guarantee:</strong> The internal error context contains secret signing seeds, stack traces, and filesystem paths. The public response strips all internal arguments and returns only stable tokens.
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Public Sanitized JSON Response:</span>
              <span className="text-emerald-400">Zero Leaks Verified</span>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-sky-300 overflow-x-auto max-h-52">
              {JSON.stringify(generatedPublicError, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
