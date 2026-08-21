import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, ShieldCheck, Database, Sliders } from 'lucide-react';

interface AssumptionPanelProps {
  assumptions: Record<string, any>;
  dataProvenance: Record<string, string>;
  warnings: string[];
}

export const AssumptionPanel: React.FC<AssumptionPanelProps> = ({
  assumptions,
  dataProvenance,
  warnings
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="glass-card rounded-2xl border border-purple-200/80 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-purple-50/60 transition-all"
      >
        <div className="flex items-center space-x-2 text-xs font-black text-purple-950">
          <Info className="w-4 h-4 text-purple-700" />
          <span>Model Assumptions & Observed vs Estimated Data Provenance</span>
        </div>

        <div className="flex items-center space-x-2 text-xs text-purple-800">
          <span className="font-mono bg-purple-100 font-black px-2.5 py-0.5 rounded-lg border border-purple-300 text-[10px] text-purple-950">
            Assumptions Disclosed
          </span>
          {isOpen ? <ChevronUp className="w-4 h-4 text-purple-700" /> : <ChevronDown className="w-4 h-4 text-purple-700" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-purple-100 text-xs text-purple-900 space-y-4 font-sans">
          
          {/* Provenance Tags Legend */}
          <div className="flex flex-wrap items-center gap-2 pt-2 text-[10px] font-bold">
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-full uppercase">
              ● OBSERVED: AGMARKNET Live Data
            </span>
            <span className="bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full uppercase">
              ▲ ESTIMATED: Regional APMC Benchmark
            </span>
            <span className="bg-purple-100 text-purple-900 border border-purple-300 px-2.5 py-1 rounded-full uppercase">
              ⚡ SIMULATED: Counterfactual Projection
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Assumptions Grid */}
            <div className="bg-purple-50/90 p-3.5 rounded-2xl border border-purple-200 space-y-2">
              <h4 className="font-black text-purple-950 flex items-center space-x-1">
                <Sliders className="w-3.5 h-3.5 text-purple-700" />
                <span>Simulation Parameters & Elasticities</span>
              </h4>
              <div className="space-y-1 font-mono text-[11px] text-purple-900">
                {Object.entries(assumptions).map(([key, val]) => (
                  <div key={key} className="flex justify-between border-b border-purple-100/60 pb-1">
                    <span className="capitalize">{key.replace(/_/g, ' ')}:</span>
                    <strong className="text-purple-950">{String(val)}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Provenance Mapping */}
            <div className="bg-indigo-50/90 p-3.5 rounded-2xl border border-indigo-200 space-y-2">
              <h4 className="font-black text-indigo-950 flex items-center space-x-1">
                <Database className="w-3.5 h-3.5 text-indigo-700" />
                <span>Field Data Provenance</span>
              </h4>
              <div className="space-y-1 text-[11px] text-indigo-950">
                {Object.entries(dataProvenance).map(([key, val]) => (
                  <div key={key} className="flex justify-between border-b border-indigo-100/60 pb-1">
                    <span className="capitalize">{key.replace(/_/g, ' ')}:</span>
                    <strong className="text-indigo-900">{val}</strong>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Warnings List */}
          {warnings.length > 0 && (
            <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-[11px] text-amber-950 space-y-1">
              <strong className="font-black text-amber-900">Simulation Disclaimers & Operational Warnings:</strong>
              <ul className="list-disc list-inside space-y-0.5 text-amber-900/90">
                {warnings.map((w, wIdx) => (
                  <li key={wIdx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}
    </div>
  );
};
