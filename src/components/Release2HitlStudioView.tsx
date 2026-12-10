/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Cpu,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  UserCheck,
  Lock,
  Layers,
  Terminal,
  ZapOff,
} from 'lucide-react';
import { TrustedCompositionAdapter } from '../core/compositionAdapter';
import { PhylaxVerifier } from '../core/phylax';
import { CapabilityRecord, DurableBoundary, LedgerEntry } from '../core/types';
import { generateAttemptId } from '../core/cryptoUtils';

interface Release2HitlStudioViewProps {
  capabilities: CapabilityRecord;
  emergencyStop: boolean;
  onToggleEffectsCapability?: () => void;
}

export const Release2HitlStudioView: React.FC<Release2HitlStudioViewProps> = ({
  capabilities,
  emergencyStop,
  onToggleEffectsCapability,
}) => {
  const [phylax] = useState(() => new PhylaxVerifier());
  const [adapter] = useState(() => new TrustedCompositionAdapter(phylax, capabilities));

  // Sync capabilities and emergency stop
  adapter.updateCapabilities(capabilities);
  adapter.setEmergencyStop(emergencyStop);

  // Form State
  const [attemptId, setAttemptId] = useState(() => generateAttemptId());
  const [commandName, setCommandName] = useState('safe_catalog_snapshot');
  const [targetService, setTargetService] = useState('cluster_eu_west_node_1');
  const [paramKey, setParamKey] = useState('dataset');
  const [paramValue, setParamValue] = useState('financial_ledger_v2');
  const [fencingEpoch, setFencingEpoch] = useState(101);
  const [rawShellInput, setRawShellInput] = useState(false);

  // Execution flow state
  const [stepState, setStepState] = useState<'idle' | 'prepared' | 'authorized' | 'completed' | 'crashed' | 'refused'>('idle');
  const [tamperAfterApproval, setTamperAfterApproval] = useState(false);
  const [crashBoundary, setCrashBoundary] = useState<DurableBoundary | null>(null);
  const [hitlModalOpen, setHitlModalOpen] = useState(false);
  const [operatorName, setOperatorName] = useState('auditor:sec_lead_sarah');
  const [lastReceipt, setLastReceipt] = useState<Record<string, unknown> | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  // Refresh trigger for ledger list
  const [, setTick] = useState(0);
  const triggerRefresh = () => setTick((t) => t + 1);

  // 1. Prepare Sealed Envelope
  const handlePrepare = () => {
    setLastError(null);
    setLastReceipt(null);
    adapter.setCrashInjection(crashBoundary);

    try {
      const res = adapter.prepareEnvelope(
        attemptId,
        commandName,
        { [paramKey]: paramValue },
        targetService,
        fencingEpoch,
        300,
        rawShellInput
      );

      if (res.ok) {
        setStepState('prepared');
      } else {
        setStepState('refused');
        setLastError(res.error?.redacted_reason || 'Preparation refused');
      }
    } catch (err: unknown) {
      setStepState('crashed');
      setLastError(err instanceof Error ? err.message : String(err));
    }
    triggerRefresh();
  };

  // 2. Open HITL Approval Modal
  const handleOpenHitlModal = () => {
    setHitlModalOpen(true);
  };

  // 3. Confirm HITL Approval
  const handleConfirmHitlApproval = () => {
    setHitlModalOpen(false);
    setLastError(null);
    adapter.setCrashInjection(crashBoundary);

    try {
      const res = adapter.bindHitlApproval(attemptId, 'operator:audit_auditor_primary', operatorName);
      if (res.ok) {
        setStepState('authorized');
      } else {
        setStepState('refused');
        setLastError(res.error?.redacted_reason || 'HITL Authorization refused');
      }
    } catch (err: unknown) {
      setStepState('crashed');
      setLastError(err instanceof Error ? err.message : String(err));
    }
    triggerRefresh();
  };

  // 4. Dispatch Effect (Atomic ledger commit & execution boundary re-verification)
  const handleDispatch = () => {
    setLastError(null);
    adapter.setCrashInjection(crashBoundary);

    const entry = adapter.getLedgerEntry(attemptId);
    if (!entry) return;

    let envelopeToDispatch = entry.envelope;
    if (tamperAfterApproval) {
      // Simulate post-approval payload substitution
      envelopeToDispatch = {
        ...entry.envelope,
        parameters: { [paramKey]: `${paramValue}_TAMPERED_POST_APPROVAL` },
      };
    }

    try {
      const res = adapter.dispatchEffect(attemptId, envelopeToDispatch);
      if (res.ok && res.receipt) {
        setStepState('completed');
        setLastReceipt(res.receipt as unknown as Record<string, unknown>);
      } else {
        setStepState('refused');
        setLastError(res.error?.redacted_reason || 'Dispatch refused');
      }
    } catch (err: unknown) {
      setStepState('crashed');
      setLastError(err instanceof Error ? err.message : String(err));
    }
    triggerRefresh();
  };

  // Reconcile crash at boundary
  const handleReconcileCrash = () => {
    try {
      const entry = adapter.reconcileAfterCrash(attemptId);
      setStepState(entry.terminal_status === 'unknown' ? 'refused' : 'completed');
      setLastError(`Reconciled after crash: Durable state is now ${entry.state.toUpperCase()} (${entry.refusal_reason})`);
    } catch (err: unknown) {
      setLastError(err instanceof Error ? err.message : String(err));
    }
    triggerRefresh();
  };

  // Reset for next attempt
  const handleNewAttempt = () => {
    const nextId = generateAttemptId();
    setAttemptId(nextId);
    setFencingEpoch((e) => e + 1);
    setStepState('idle');
    setLastReceipt(null);
    setLastError(null);
    setTamperAfterApproval(false);
    triggerRefresh();
  };

  const ledgerList: LedgerEntry[] = Array.from(adapter.getLedger().values());

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
              <Cpu className="w-4 h-4" />
              <span>Section 5: Release 2 — T3 Durable HITL Effects Studio</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Trusted Effect-Grant Composition Adapter, Fencing Epochs & Crash Qualification
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              An effect is possible only through a durable, user-authorized, idempotent state machine.
              Sealed envelopes only. Admission check + Final execution boundary re-verification.
              Local inert dry-run driver.
            </p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono shrink-0">
            <div className="text-slate-400 text-[10px] uppercase">Effects Capability Bit:</div>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                capabilities.effects
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}>
                {capabilities.effects ? 'PERMIT (SANDBOX TEST)' : 'DENY (SAFE DEFAULT)'}
              </span>
              {onToggleEffectsCapability && (
                <button
                  type="button"
                  onClick={onToggleEffectsCapability}
                  className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                >
                  {capabilities.effects ? 'Toggle to Deny' : 'Permit (Sandbox)'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Composition Rules Banner */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300">
        <div className="text-sky-400 font-bold mb-2 flex items-center gap-2 uppercase tracking-wide">
          <Layers className="w-4 h-4" />
          <span>Normative Contract Freeze: The 8 Composition Rules</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <strong>Rule 1:</strong> Sealed command envelope only; arbitrary shell text strictly refused.
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <strong>Rule 2-3:</strong> Two-phase verification: admission check + final execution boundary.
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <strong>Rule 4:</strong> Atomic commit: Ledger transition + epoch reservation in 1 transaction.
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800">
            <strong>Rule 6-7:</strong> Work in doubt becomes UNKNOWN; zero silent rollback; exact replay.
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive 4-Step Pipeline Studio (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2 font-mono">
                <Play className="w-4 h-4 text-emerald-400" />
                <span>Execution State Machine Studio</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                prepared → authorized → dispatched → acknowledged | unknown | refused
              </p>
            </div>
            <button
              type="button"
              onClick={handleNewAttempt}
              className="px-2.5 py-1 text-xs font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Attempt</span>
            </button>
          </div>

          {/* Step Indicators */}
          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <div
              className={`p-2.5 rounded-lg border flex flex-col justify-between ${
                stepState === 'prepared' || stepState === 'authorized' || stepState === 'completed'
                  ? 'bg-sky-950/40 border-sky-500/40 text-sky-200'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              <span className="text-[10px] uppercase text-slate-400">Step 1</span>
              <span className="font-bold">Prepared</span>
            </div>
            <div
              className={`p-2.5 rounded-lg border flex flex-col justify-between ${
                stepState === 'authorized' || stepState === 'completed'
                  ? 'bg-sky-950/40 border-sky-500/40 text-sky-200'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              <span className="text-[10px] uppercase text-slate-400">Step 2</span>
              <span className="font-bold">HITL Authorized</span>
            </div>
            <div
              className={`p-2.5 rounded-lg border flex flex-col justify-between ${
                stepState === 'completed'
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : stepState === 'refused'
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : stepState === 'crashed'
                  ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              <span className="text-[10px] uppercase text-slate-400">Step 3</span>
              <span className="font-bold">
                {stepState === 'completed'
                  ? 'Acknowledged'
                  : stepState === 'crashed'
                  ? 'Crash (In Doubt)'
                  : stepState === 'refused'
                  ? 'Refused'
                  : 'Dispatched'}
              </span>
            </div>
          </div>

          {/* Form Fields for Envelope Configuration */}
          <div className="space-y-3 text-xs font-mono bg-slate-950 p-4 rounded-lg border border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Attempt Identity (Idempotency Key):</label>
                <input
                  type="text"
                  value={attemptId}
                  disabled={stepState !== 'idle'}
                  onChange={(e) => setAttemptId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-sky-400 text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Fencing Epoch:</label>
                <input
                  type="number"
                  value={fencingEpoch}
                  disabled={stepState !== 'idle'}
                  onChange={(e) => setFencingEpoch(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Sealed Command Name:</label>
                <select
                  value={commandName}
                  disabled={stepState !== 'idle'}
                  onChange={(e) => setCommandName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
                >
                  <option value="safe_catalog_snapshot">safe_catalog_snapshot</option>
                  <option value="inert_noop_echo">inert_noop_echo</option>
                  <option value="safe_quota_reservation">safe_quota_reservation</option>
                  <option value="sh -c 'curl evil.com'">sh -c &apos;curl evil.com&apos; (Forbidden Shell)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Target Service Cell:</label>
                <input
                  type="text"
                  value={targetService}
                  disabled={stepState !== 'idle'}
                  onChange={(e) => setTargetService(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Parameter Key:</label>
                <input
                  type="text"
                  value={paramKey}
                  disabled={stepState !== 'idle'}
                  onChange={(e) => setParamKey(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Parameter Value:</label>
                <input
                  type="text"
                  value={paramValue}
                  disabled={stepState !== 'idle'}
                  onChange={(e) => setParamValue(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
                />
              </div>
            </div>

            {/* Adversarial & Crash Simulation Toggles */}
            <div className="border-t border-slate-800 pt-3 space-y-2 text-[11px]">
              <div className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Adversarial & Fault Injection Options:</span>
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rawShellInput}
                    disabled={stepState !== 'idle'}
                    onChange={(e) => setRawShellInput(e.target.checked)}
                    className="rounded border-slate-700 text-rose-500"
                  />
                  <span>Simulate Raw Shell Flag</span>
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tamperAfterApproval}
                    onChange={(e) => setTamperAfterApproval(e.target.checked)}
                    className="rounded border-slate-700 text-amber-500"
                  />
                  <span className="text-amber-300 font-bold">Tamper Payload After Approval</span>
                </label>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Inject Crash at Durable Boundary:</label>
                <select
                  value={crashBoundary || 'NONE'}
                  onChange={(e) =>
                    setCrashBoundary(e.target.value === 'NONE' ? null : (e.target.value as DurableBoundary))
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs"
                >
                  <option value="NONE">None (Normal Execution)</option>
                  <option value="BOUNDARY_1_PREPARED">Boundary 1: Prepared</option>
                  <option value="BOUNDARY_2_AUTHORIZED">Boundary 2: Authorized</option>
                  <option value="BOUNDARY_3_DISPATCHED">Boundary 3: Dispatched (T3 Qualification Gate)</option>
                  <option value="BOUNDARY_4_RECEIPT_WRITE">Boundary 4: Receipt Write</option>
                  <option value="BOUNDARY_5_POST_PUBLICATION">Boundary 5: Post Publication</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            {stepState === 'idle' && (
              <button
                type="button"
                onClick={handlePrepare}
                className="flex-1 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs font-mono transition-colors"
              >
                1. Prepare Sealed Envelope
              </button>
            )}

            {stepState === 'prepared' && (
              <button
                type="button"
                onClick={handleOpenHitlModal}
                className="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs font-mono transition-colors flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>2. Open HITL Authorization Modal</span>
              </button>
            )}

            {stepState === 'authorized' && (
              <button
                type="button"
                onClick={handleDispatch}
                className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono transition-colors flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                <span>3. Atomic Dispatch to Inert Driver</span>
              </button>
            )}

            {stepState === 'crashed' && (
              <button
                type="button"
                onClick={handleReconcileCrash}
                className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs font-mono transition-colors flex items-center justify-center gap-2"
              >
                <ZapOff className="w-4 h-4" />
                <span>Subprocess Crash Detected → Reconcile to Durable Ledger</span>
              </button>
            )}
          </div>

          {/* Outcome & Errors */}
          {lastError && (
            <div className="bg-rose-950/40 border border-rose-500/50 rounded-lg p-3 text-xs font-mono text-rose-200">
              <div className="font-bold flex items-center gap-1.5 text-rose-300">
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>Execution Refused / Error</span>
              </div>
              <div className="mt-1 text-slate-300">{lastError}</div>
            </div>
          )}

          {lastReceipt && (
            <div className="bg-emerald-950/40 border border-emerald-500/50 rounded-lg p-3 text-xs font-mono text-emerald-200 space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>T3 Durable Inert Dispatch Receipt Generated</span>
              </div>
              <pre className="bg-slate-950/80 p-2.5 rounded border border-emerald-900/50 text-[11px] text-sky-300 overflow-x-auto max-h-40">
                {JSON.stringify(lastReceipt, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Durable Ledger & Audit Trail (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <Terminal className="w-4 h-4 text-sky-400" />
              <span>Durable StepLedger Records</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              {ledgerList.length} Entries
            </span>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {ledgerList.length === 0 ? (
              <div className="text-xs font-mono text-slate-500 p-4 text-center border border-dashed border-slate-800 rounded-lg">
                No ledger records created yet. Run an attempt to observe state transitions.
              </div>
            ) : (
              ledgerList.map((entry) => (
                <div
                  key={entry.attempt_id}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-300 break-all">{entry.attempt_id}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        entry.state === 'acknowledged'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : entry.state === 'unknown'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : entry.state === 'refused'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                      }`}
                    >
                      {entry.state}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400">
                    <div>Command: {entry.envelope.command_name}</div>
                    <div>Target: {entry.envelope.target_service} (Epoch: {entry.fencing_epoch})</div>
                    {entry.approval && (
                      <div className="text-amber-400/80">
                        HITL Approval: {entry.approval.human_operator} (Used: {String(entry.approval.single_use_consumed)})
                      </div>
                    )}
                    {entry.refusal_reason && (
                      <div className="text-rose-400">Reason: {entry.refusal_reason}</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* HITL Scoped Approval Modal */}
      {hitlModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-sm">
                <UserCheck className="w-5 h-5 text-amber-400" />
                <span>Scoped HITL Human Confirmation</span>
              </div>
              <button
                type="button"
                onClick={() => setHitlModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕ Cancel
              </button>
            </div>

            <p className="text-xs text-slate-300 font-mono">
              Explicit, scoped human approval for concrete attempt identity <strong className="text-sky-300">{attemptId}</strong>.
              This cryptographic approval is strictly single-use and bound to payload digest, principal, target, epoch, and expiry.
            </p>

            <div className="space-y-2 text-xs font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div>
                <label className="text-slate-400 block mb-1">Human Operator Identity:</label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-xs font-mono"
                />
              </div>
              <div className="text-[11px] text-slate-400 pt-1">
                Bound Target: <span className="text-slate-200">{targetService}</span> (Epoch: {fencingEpoch})
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setHitlModalOpen(false)}
                className="px-3 py-1.5 text-xs font-mono rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Reject & Close
              </button>
              <button
                type="button"
                onClick={handleConfirmHitlApproval}
                className="px-4 py-2 text-xs font-mono font-bold rounded bg-amber-600 hover:bg-amber-500 text-white transition-colors"
              >
                Sign & Bind Single-Use Approval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
