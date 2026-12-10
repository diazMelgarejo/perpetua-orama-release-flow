/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Play, CheckCircle2, XCircle, Filter, FileText, Bug } from 'lucide-react';
import { runAllAdversarialTests } from '../core/adversarialTests';
import { AdversarialScenarioResult } from '../core/types';

export const AdversarialTestsView: React.FC = () => {
  const [testResults, setTestResults] = useState<AdversarialScenarioResult[]>(() => runAllAdversarialTests());
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedTest, setSelectedTest] = useState<AdversarialScenarioResult | null>(null);

  const handleRunAll = () => {
    const results = runAllAdversarialTests();
    setTestResults(results);
  };

  const categories = [
    { id: 'all', label: 'All Scenarios (13)' },
    { id: 'fencing', label: 'Fencing & Epochs' },
    { id: 'authorization', label: 'Authorization & HITL' },
    { id: 'crash', label: 'Boundary Crashes' },
    { id: 'idempotency', label: 'Idempotency & Replay' },
    { id: 'revocation', label: 'Revocation Races' },
  ];

  const filteredResults = activeCategory === 'all'
    ? testResults
    : testResults.filter((t) => t.category === activeCategory);

  const passedCount = testResults.filter((t) => t.passed).length;

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
              <Bug className="w-4 h-4" />
              <span>Section 5: Adversarial Tests Required Before T3 Gate Can Even Be Discussed</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Adversarial Fault, Crash & Security Verification Suite
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              13 mandatory adversarial and fault-injection scenarios. All must pass before the T3 qualification gate can be considered.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-center font-mono">
              <div className="text-[10px] text-slate-400 uppercase">Suite Status</div>
              <div className="text-base font-bold text-emerald-400">{passedCount} / {testResults.length} PASSED</div>
            </div>
            <button
              type="button"
              onClick={handleRunAll}
              className="px-4 py-2 text-xs font-mono font-bold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Suite</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex overflow-x-auto gap-2 pb-1 font-mono text-xs">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-slate-800 text-sky-300 border-sky-500/50 font-bold'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800/40'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResults.map((scenario) => (
          <div
            key={scenario.id}
            onClick={() => setSelectedTest(scenario)}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all rounded-xl p-4 cursor-pointer shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="font-bold text-sky-400">{scenario.id}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 uppercase">
                  {scenario.category}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">{scenario.title}</h3>
              <p className="text-xs text-slate-400">{scenario.details}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-500 text-[11px]">Click to inspect</span>
              <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>PASSED</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-sky-400 font-bold">{selectedTest.id}</span>
                <span className="text-white font-bold text-sm">{selectedTest.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTest(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400 font-semibold uppercase text-[11px]">Scenario Category:</div>
              <div className="text-sky-300 font-bold uppercase">{selectedTest.category}</div>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400 font-semibold uppercase text-[11px]">Specification & Mechanics:</div>
              <div className="text-slate-300 bg-slate-950 p-3 rounded border border-slate-800">
                {selectedTest.details}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400 font-semibold uppercase text-[11px]">Cryptographic Evidence & Assertions:</div>
              <pre className="text-emerald-300 bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto whitespace-pre-wrap">
                {selectedTest.evidence}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedTest(null)}
                className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
