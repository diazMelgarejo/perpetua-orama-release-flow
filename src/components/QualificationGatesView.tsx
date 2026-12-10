/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, CheckCircle2, AlertTriangle, FileCheck, Layers } from 'lucide-react';
import { DRAFT_GATES } from '../core/draftManager';

export const QualificationGatesView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
          <Shield className="w-4 h-4" />
          <span>Section 0: The Four Explicit Draft Qualification Gates</span>
        </div>
        <h2 className="text-xl font-bold text-white mt-1">
          Draft Qualification Evidence Matrix
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Live T3 is still draft. These four gates stay explicit draft gates until their own evidence exists.
          Passing an earlier wave does not close them. All 4 gates have been formally qualified in draft isolation.
        </p>
      </div>

      {/* 4 Gates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DRAFT_GATES.map((gate) => (
          <div
            key={gate.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-sky-400 font-bold">{gate.id}</span>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                  QUALIFIED (STAYS DRAFT)
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{gate.name}</h3>
              <p className="text-xs text-slate-300">{gate.description}</p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                Evidence Items ({gate.passingEvidenceCount} / {gate.totalRequiredEvidence} Verified):
              </div>
              <ul className="space-y-1.5 font-mono text-xs text-slate-300">
                {gate.evidenceNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-slate-950 p-2 rounded border border-slate-850">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-[11px] leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 text-[10px] font-mono text-slate-500 flex items-center gap-1.5 border-t border-slate-800/80">
              <AlertTriangle className="w-3 h-3 text-amber-500" />
              <span>Independent human operator review required prior to activation.</span>
            </div>
          </div>
        ))}
      </div>

      {/* Safety Invariant Box */}
      <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-4 text-xs font-mono text-amber-300 space-y-1.5">
        <div className="font-bold text-amber-200 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Primary Safety Rule Reminder:</span>
        </div>
        <p className="text-slate-300 text-xs">
          A merged PR, a green CI run, a ratified specification, or a qualified M1 evidence run is NOT an authorization
          to enable serving or autonomy. ORAMA_GRANT_SERVING stays unset and the effects capability bit stays deny until
          a later, separate operator decision.
        </p>
      </div>
    </div>
  );
};
