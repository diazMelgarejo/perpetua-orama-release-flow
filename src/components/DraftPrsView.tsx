/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GitPullRequest, GitBranch, Shield, CheckCircle2, AlertOctagon, FileText, Lock, Copy, Check } from 'lucide-react';
import { DRAFT_PRS, UNIVERSAL_CHECKLIST } from '../core/draftManager';
import { DraftPRRecord } from '../core/types';

export const DraftPrsView: React.FC = () => {
  const [selectedPr, setSelectedPr] = useState<DraftPRRecord | null>(null);
  const [copiedPrId, setCopiedPrId] = useState<string | null>(null);

  const handleCopy = (pr: DraftPRRecord) => {
    const text = `Draft PR ${pr.id} (${pr.repo})\nBranch: ${pr.branch}\nSHA: ${pr.candidateSha}\nRegistry Digest: ${pr.registryDigest}\nManifest Digest: ${pr.manifestDigest}\n\nDisclaimer: ${pr.bodyDisclaimer}\n\nNotes:\n- ${pr.description}\n- Closes: ${pr.closesGates}`;
    navigator.clipboard.writeText(text);
    setCopiedPrId(pr.id);
    setTimeout(() => setCopiedPrId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
              <GitPullRequest className="w-4 h-4" />
              <span>Section 2: One new draft PR per affected repo</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Candidate Pins, Branch Isolation & Non-Force Draft PRs
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              One repository, one draft, non-force branch. No history rewrite. Producer before consumer.
              Candidate pins first. Repin only after actual merge in an epilogue follow-up outside this plan.
            </p>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-xs font-mono text-amber-300 max-w-sm">
            <div className="flex items-center gap-2 font-semibold text-amber-200 mb-1">
              <AlertOctagon className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Agate Excluded From Wave</span>
            </div>
            Hardware-eligibility evidence is out of scope. Release 2 driver is local, inert, and dry-run, so Agate stays unpinned.
          </div>
        </div>
      </div>

      {/* Universal Checklist Summary */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
        <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>Section 7: Universal Checklist (Enforced Across All 5 Drafts)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs font-mono">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Exact source/registry digests</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Fresh non-editable Python env</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Targeted regression & fault tests</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Red-team refusals verified</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Serving identity least privilege</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Rollback preserves evidence</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Draft PR strictly forbids merge</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800/80 rounded p-2.5 flex items-center gap-2 text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>#454 & #77 untouched references</span>
          </div>
        </div>
      </div>

      {/* Draft PR Cards */}
      <div className="grid grid-cols-1 gap-4">
        {DRAFT_PRS.map((pr) => (
          <div
            key={pr.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all rounded-xl p-5 shadow-sm"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400 font-mono font-bold flex items-center justify-center text-sm">
                  {pr.id}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">{pr.repo}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      DRAFT ONLY
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-sky-300 font-mono mt-0.5">
                    <GitBranch className="w-3.5 h-3.5 text-sky-400" />
                    <span>{pr.branch}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPr(pr)}
                  className="px-3 py-1.5 text-xs font-mono font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Inspect PR Body</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(pr)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  title="Copy PR details"
                >
                  {copiedPrId === pr.id ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-300 mt-3">{pr.description}</p>

            {/* Candidate Metadata Grid */}
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs font-mono bg-slate-950/60 p-3 rounded-lg border border-slate-800">
              <div>
                <span className="text-slate-400 block text-[11px]">Candidate Head SHA:</span>
                <span className="text-emerald-400 font-bold break-all">{pr.candidateSha.substring(0, 16)}...</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Depends On (Untouched):</span>
                <span className="text-sky-300">{pr.dependsOn}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Gate Scope:</span>
                <span className="text-amber-300">{pr.closesGates}</span>
              </div>
            </div>

            {/* Mandatory Non-Merge Disclaimer */}
            <div className="mt-3 bg-rose-950/20 border border-rose-500/30 rounded-md px-3 py-2 text-xs font-mono text-rose-300 flex items-start gap-2">
              <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong>Mandatory PR Header:</strong> {pr.bodyDisclaimer}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* PR Detail Modal */}
      {selectedPr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                  {selectedPr.id}
                </span>
                <h3 className="text-lg font-bold text-white">{selectedPr.repo} — PR Specification</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPr(null)}
                className="text-slate-400 hover:text-white text-sm font-mono px-2 py-1"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs text-slate-300 bg-slate-950 p-4 rounded-lg border border-slate-800 max-h-96 overflow-y-auto">
              <div className="text-amber-400 font-bold border-b border-slate-800 pb-2">
                ## PR Title: [{selectedPr.id}] {selectedPr.repo}: {selectedPr.closesGates} (DRAFT)
              </div>
              <p className="text-rose-300 bg-rose-950/30 p-2 rounded border border-rose-900">
                **CRITICAL NOTICE**: {selectedPr.bodyDisclaimer}
              </p>
              <div>
                <strong className="text-slate-400">Target Branch:</strong> {selectedPr.branch}
              </div>
              <div>
                <strong className="text-slate-400">Pinned Candidate SHA:</strong> {selectedPr.candidateSha}
              </div>
              <div>
                <strong className="text-slate-400">Registry Digest:</strong> {selectedPr.registryDigest}
              </div>
              <div>
                <strong className="text-slate-400">Manifest Digest:</strong> {selectedPr.manifestDigest}
              </div>
              <div>
                <strong className="text-slate-400">Depends On (Does Not Edit):</strong> {selectedPr.dependsOn}
              </div>
              <div className="mt-2 text-slate-400 border-t border-slate-800 pt-2">
                {selectedPr.description}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopy(selectedPr)}
                className="px-4 py-2 text-xs font-mono rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold transition-colors flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy PR Markdown</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
