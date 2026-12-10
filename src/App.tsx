/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { DraftPrsView } from './components/DraftPrsView';
import { Release0BaselineView } from './components/Release0BaselineView';
import { Release1ServingView } from './components/Release1ServingView';
import { Release2HitlStudioView } from './components/Release2HitlStudioView';
import { AdversarialTestsView } from './components/AdversarialTestsView';
import { QualificationGatesView } from './components/QualificationGatesView';
import { ReceiptsViewer } from './components/ReceiptsViewer';
import { CapabilityRecord, DEFAULT_DENY_CAPABILITIES } from './core/types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('pipeline');
  const [emergencyStop, setEmergencyStop] = useState<boolean>(false);
  const [capabilities, setCapabilities] = useState<CapabilityRecord>({
    ...DEFAULT_DENY_CAPABILITIES,
  });

  const handleUpdateCapability = (key: keyof CapabilityRecord, val: boolean) => {
    setCapabilities((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  const handleResetCapabilities = () => {
    setCapabilities({ ...DEFAULT_DENY_CAPABILITIES });
  };

  const handleToggleEmergencyStop = () => {
    setEmergencyStop((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/20 selection:text-amber-200">
      <Header
        emergencyStop={emergencyStop}
        onToggleEmergencyStop={handleToggleEmergencyStop}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'pipeline' && <DraftPrsView />}
        {activeTab === 'release0' && (
          <Release0BaselineView
            capabilities={capabilities}
            onUpdateCapability={handleUpdateCapability}
            onResetCapabilities={handleResetCapabilities}
          />
        )}
        {activeTab === 'release1' && <Release1ServingView />}
        {activeTab === 'release2' && (
          <Release2HitlStudioView
            capabilities={capabilities}
            emergencyStop={emergencyStop}
            onToggleEffectsCapability={() => handleUpdateCapability('effects', !capabilities.effects)}
          />
        )}
        {activeTab === 'adversarial' && <AdversarialTestsView />}
        {activeTab === 'gates' && <QualificationGatesView />}
        {activeTab === 'receipts' && <ReceiptsViewer />}
      </main>

      {/* Persistent System Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/60 py-4 px-4 text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>Orama Release 0–2 Execution Plan • Candidate Heads Sealed • Zero Runtime Autonomy</span>
          </div>
          <div className="text-slate-400">
            PR References #454 & #77 untouched • Target Date: 2026-10-25
          </div>
        </div>
      </footer>
    </div>
  );
}
