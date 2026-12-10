/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, AlertTriangle, Lock, RefreshCw, Power } from 'lucide-react';

interface HeaderProps {
  emergencyStop: boolean;
  onToggleEmergencyStop: () => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  emergencyStop,
  onToggleEmergencyStop,
  activeTab,
  onSelectTab,
}) => {
  const tabs = [
    { id: 'pipeline', label: 'Draft PRs (D0–D4)', badge: '5 PRs' },
    { id: 'release0', label: 'R0: Baseline & Refusal', badge: 'Default Deny' },
    { id: 'release1', label: 'R1: Verifier Serving', badge: '503 Fail-Closed' },
    { id: 'release2', label: 'R2: T3 HITL Effects', badge: 'Inert Driver' },
    { id: 'adversarial', label: 'Adversarial Suite', badge: '13/13 Pass' },
    { id: 'gates', label: '4 Draft Gates', badge: 'Qualified' },
    { id: 'receipts', label: 'Dated Receipts', badge: 'Export' },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40">
      {/* Top Banner: Status & Authorization Boundary */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 flex flex-wrap items-center justify-between text-xs text-amber-300 font-mono">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-semibold text-amber-200 uppercase tracking-wide">
            STATUS: DRAFT PLANNING & QUALIFICATION ONLY
          </span>
          <span className="hidden md:inline text-amber-400/60">•</span>
          <span className="hidden md:inline text-amber-300/80">
            Authorization: NONE (No activation, no serving enablement, no effects enablement, no merge)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400">Date: 2026-10-25 (Asia/Manila)</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            ORAMA_GRANT_SERVING: UNSET
          </span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500/20 via-sky-500/10 to-amber-500/20 border border-slate-700 flex items-center justify-center text-sky-400 shadow-inner">
            <Lock className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                ORAMA SYSTEM
                <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30 font-mono">
                  RELEASE 0–2 WORKBENCH
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Wave 0 Baseline • R1 Verifier-Only • R2 T3 Durable HITL Effects Engine
            </p>
          </div>
        </div>

        {/* Action Controls & Emergency Stop */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Phylax Read-Only</span>
          </div>

          <button
            type="button"
            onClick={onToggleEmergencyStop}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              emergencyStop
                ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-900/40 animate-pulse'
                : 'bg-slate-800 hover:bg-rose-950/60 text-rose-300 border-rose-500/30 hover:border-rose-500'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{emergencyStop ? 'EMERGENCY STOP ACTIVE' : 'EMERGENCY STOP'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-1 border-t border-slate-800/80 pt-1 pb-1 text-sm font-medium">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-md whitespace-nowrap transition-colors text-xs font-medium cursor-pointer ${
                isActive
                  ? 'bg-slate-800 text-sky-400 border-b-2 border-sky-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  isActive
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
