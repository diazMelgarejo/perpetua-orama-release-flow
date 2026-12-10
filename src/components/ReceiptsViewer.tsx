/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileText, Copy, Check, Download, FileCode } from 'lucide-react';
import {
  generateBaselineReceiptMarkdown,
  generateRelease2QualificationReceiptMarkdown,
} from '../core/draftManager';

export const ReceiptsViewer: React.FC = () => {
  const [selectedReceipt, setSelectedReceipt] = useState<'baseline' | 'qualification'>('qualification');
  const [copied, setCopied] = useState(false);

  const baselineMd = generateBaselineReceiptMarkdown();
  const qualificationMd = generateRelease2QualificationReceiptMarkdown();

  const currentMd = selectedReceipt === 'baseline' ? baselineMd : qualificationMd;
  const currentFileName = selectedReceipt === 'baseline'
    ? 'activation-readiness-baseline-2026-10-25.md'
    : 'release-2-qualification-receipt-2026-10-25.md';

  const handleCopy = () => {
    navigator.clipboard.writeText(currentMd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentMd], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
              <FileCode className="w-4 h-4" />
              <span>Dated Normative Receipts & Cryptographic Seals</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Cryptographic Baseline & Release 2 Qualification Receipts
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Successor receipts written to \`docs/v2/references/\`. Records exact main candidate SHAs,
              manifest and registry digests, and the 4 draft gate qualification states.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 text-xs font-mono rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-3.5 py-2 text-xs font-mono font-bold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download File</span>
            </button>
          </div>
        </div>
      </div>

      {/* Switcher Tabs */}
      <div className="flex gap-3 font-mono text-xs">
        <button
          type="button"
          onClick={() => setSelectedReceipt('qualification')}
          className={`px-4 py-2 rounded-lg border transition-all cursor-pointer ${
            selectedReceipt === 'qualification'
              ? 'bg-slate-800 text-sky-300 border-sky-500/50 font-bold shadow-sm'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
          }`}
        >
          Release 2 Qualification Receipt (T3 HITL Effects)
        </button>
        <button
          type="button"
          onClick={() => setSelectedReceipt('baseline')}
          className={`px-4 py-2 rounded-lg border transition-all cursor-pointer ${
            selectedReceipt === 'baseline'
              ? 'bg-slate-800 text-sky-300 border-sky-500/50 font-bold shadow-sm'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
          }`}
        >
          Activation Readiness Baseline Receipt (Wave 0)
        </button>
      </div>

      {/* Code Viewer */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-inner">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-xs font-mono text-slate-400">
          <span className="text-sky-400 font-bold">{currentFileName}</span>
          <span>UTF-8 Markdown Format</span>
        </div>
        <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-[600px]">
          {currentMd}
        </pre>
      </div>
    </div>
  );
};
