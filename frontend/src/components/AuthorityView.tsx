import React, { useEffect, useState } from 'react';
import { InterventionSimulator } from './InterventionSimulator';
import { CitizenEvidenceForm } from './CitizenEvidenceForm';
import { PriceTransmissionMap } from './PriceTransmissionMap';
import { Sliders, FileText, MapPin, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export const AuthorityView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'evidence'>('simulator');
  const [commodity, setCommodity] = useState('Onion');
  const [market, setMarket] = useState('Lasalgaon');

  return (
    <div className="space-y-6">
      
      {/* View Header Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-200 pb-4">
        <div>
          <h2 className="font-display font-black text-2xl md:text-3xl text-purple-950">
            Authority & Policy Analyst Control Desk
          </h2>
          <p className="text-xs text-purple-800 font-medium mt-1">
            Access counterfactual intervention scenario modeling and privacy-preserving citizen evidence review workflows.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center space-x-2 bg-purple-100/80 p-1.5 rounded-2xl border border-purple-200">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'simulator'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-purple-900 hover:bg-purple-200/60'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Intervention Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('evidence')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'evidence'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-purple-900 hover:bg-purple-200/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Submit Evidence</span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'simulator' && (
        <InterventionSimulator commodity={commodity} market={market} />
      )}

      {activeTab === 'evidence' && (
        <div className="space-y-6">
          <CitizenEvidenceForm commodity={commodity} market={market} />
          <PriceTransmissionMap commodity={commodity} />
        </div>
      )}

    </div>
  );
};
