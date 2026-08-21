import React, { useState, useEffect } from 'react';
import type { InterventionRequest, InterventionResponse, InterventionType, ScenarioComparisonResponse } from '../api';
import { simulateIntervention, compareInterventions } from '../api';
import { AssumptionPanel } from './AssumptionPanel';
import { ScenarioComparison } from './ScenarioComparison';
import { Sliders, Play, Scale, ShieldCheck, AlertTriangle, ArrowRight, DollarSign, TrendingDown, Truck, Package, Info } from 'lucide-react';
import { ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

interface InterventionSimulatorProps {
  commodity: string;
  market: string;
}

export const InterventionSimulator: React.FC<InterventionSimulatorProps> = ({
  commodity: initialCommodity,
  market: initialMarket
}) => {
  const [commodity, setCommodity] = useState(initialCommodity);
  const [originMarket, setOriginMarket] = useState(initialMarket);
  const [scenarioName, setScenarioName] = useState('Buffer Release Counterfactual');
  const [interventionType, setInterventionType] = useState<InterventionType>('buffer_stock_release');
  const [quantityQuintals, setQuantityQuintals] = useState<number>(5000);
  const [durationDays, setDurationDays] = useState<number>(14);
  const [transportCost, setTransportCost] = useState<number>(120);

  const [loading, setLoading] = useState(false);
  const [simResult, setSimResult] = useState<InterventionResponse | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ScenarioComparisonResponse | null>(null);

  const handleRunSimulation = async () => {
    setLoading(true);
    try {
      const req: InterventionRequest = {
        scenario_name: scenarioName,
        intervention_type: interventionType,
        commodity,
        origin_market_id: originMarket,
        target_market_ids: ['Mumbai', 'Delhi'],
        quantity_quintals: quantityQuintals,
        duration_days: durationDays,
        transport_cost_per_quintal: transportCost
      };
      const res = await simulateIntervention(req);
      setSimResult(res);

      // Auto compare with alternate options
      const compRes = await compareInterventions(commodity, [
        req,
        {
          scenario_name: 'Arrival Diversion Scenario',
          intervention_type: 'arrival_diversion',
          commodity,
          origin_market_id: originMarket,
          target_market_ids: ['Mumbai', 'Pune'],
          quantity_quintals: Math.round(quantityQuintals * 0.7),
          duration_days: 10
        }
      ]);
      setComparisonResult(compRes);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleRunSimulation();
  }, [commodity, originMarket]);

  return (
    <div className="space-y-6">
      
      {/* Policy Simulator Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-purple-200/80 bg-gradient-to-r from-purple-900/90 via-indigo-900/90 to-purple-950/90 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-purple-500/30 text-purple-200 border border-purple-400/40 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                Module 1 — Policy Counterfactual Engine
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                Live Market Graph Solver
              </span>
            </div>
            <h2 className="font-display font-black text-2xl md:text-3xl text-white mt-2">
              PRISM Counterfactual Intervention Simulator
            </h2>
            <p className="text-xs text-purple-200 mt-1 max-w-2xl font-sans">
              Simulate hypothetical supply buffers, procurement interventions, and route diversions before taking action.
              Outputs clearly tag <strong className="text-emerald-300 font-black">Observed</strong>, <strong className="text-amber-300 font-black">Estimated</strong>, and <strong className="text-purple-300 font-black">Simulated</strong> parameters.
            </p>
          </div>

          <button
            onClick={handleRunSimulation}
            disabled={loading}
            className="purple-gradient-btn text-white font-black text-xs px-6 py-3.5 rounded-2xl shadow-lg flex items-center space-x-2 shrink-0 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{loading ? 'Running Solver...' : 'RUN SIMULATION'}</span>
          </button>
        </div>
      </div>

      {/* Simulator Form Controls */}
      <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-4 font-sans">
        <h3 className="font-display font-black text-sm text-purple-950 flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-purple-700" />
          <span>Intervention Parameter Controls</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Scenario Name */}
          <div>
            <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Scenario Label</label>
            <input
              type="text"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          {/* Intervention Type */}
          <div>
            <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Intervention Type</label>
            <select
              value={interventionType}
              onChange={(e) => setInterventionType(e.target.value as InterventionType)}
              className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 focus:ring-2 focus:ring-purple-500 outline-none"
            >
              <option value="buffer_stock_release">Buffer Stock Release</option>
              <option value="arrival_diversion">Arrival Diversion to Metro</option>
              <option value="emergency_procurement">Emergency Procurement Support</option>
              <option value="transport_route_optimization">Transport Freight Subsidy</option>
              <option value="temporary_storage_release">Temporary Cold Storage Release</option>
              <option value="inspection_intensification">Anti-Hoarding Market Inspection</option>
              <option value="mandi_capacity_expansion">Mandi Yard Expansion</option>
            </select>
          </div>

          {/* Quantity */}
          <div>
            <div className="flex justify-between text-[11px] font-bold text-purple-900 uppercase mb-1">
              <span>Quantity (Quintals)</span>
              <span className="font-mono text-purple-950">{quantityQuintals.toLocaleString()} qtl</span>
            </div>
            <input
              type="range"
              min="500"
              max="50000"
              step="500"
              value={quantityQuintals}
              onChange={(e) => setQuantityQuintals(Number(e.target.value))}
              className="w-full accent-purple-700"
            />
          </div>

          {/* Duration */}
          <div>
            <div className="flex justify-between text-[11px] font-bold text-purple-900 uppercase mb-1">
              <span>Duration (Days)</span>
              <span className="font-mono text-purple-950">{durationDays} Days</span>
            </div>
            <input
              type="range"
              min="1"
              max="60"
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full accent-purple-700"
            />
          </div>

          {/* Transport Cost */}
          <div>
            <div className="flex justify-between text-[11px] font-bold text-purple-900 uppercase mb-1">
              <span>Transport Cost (₹/qtl)</span>
              <span className="font-mono text-purple-950">₹{transportCost}/qtl</span>
            </div>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={transportCost}
              onChange={(e) => setTransportCost(Number(e.target.value))}
              className="w-full accent-purple-700"
            />
          </div>

          {/* Target Mandi */}
          <div>
            <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Target Commodity</label>
            <input
              type="text"
              value={commodity}
              readOnly
              className="w-full bg-purple-50/80 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 cursor-not-allowed"
            />
          </div>

        </div>
      </div>

      {/* Simulation Output Section */}
      {simResult && (
        <div className="space-y-6">
          
          {/* Key Impact Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Projected Price Card */}
            <div className="glass-card p-5 rounded-2xl border border-purple-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-purple-800">
                <span>Simulated Price</span>
                <span className="bg-purple-100 text-purple-900 font-mono text-[10px] font-black px-2 py-0.5 rounded uppercase border border-purple-300">
                  ⚡ SIMULATED
                </span>
              </div>
              <div className="font-display font-black text-2xl text-purple-950">
                ₹{simResult.projected_price_median} <span className="text-xs font-normal text-purple-700">/ qtl</span>
              </div>
              <div className="text-[11px] font-medium text-purple-800 flex justify-between font-mono">
                <span>Low: ₹{simResult.projected_price_low}</span>
                <span>High: ₹{simResult.projected_price_high}</span>
              </div>
            </div>

            {/* Consumer Retail Relief */}
            <div className="glass-card p-5 rounded-2xl border border-teal-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-teal-800">
                <span>Consumer Price</span>
                <span className="bg-teal-100 text-teal-900 font-mono text-[10px] font-black px-2 py-0.5 rounded uppercase border border-teal-300">
                  ⚡ SIMULATED
                </span>
              </div>
              <div className="font-display font-black text-2xl text-teal-950">
                ₹{simResult.projected_consumer_price.value} <span className="text-xs font-normal text-teal-700">/ kg</span>
              </div>
              <p className="text-[11px] font-medium text-teal-800">
                {simResult.consumer_impact}
              </p>
            </div>

            {/* Estimated Intervention Cost */}
            <div className="glass-card p-5 rounded-2xl border border-indigo-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-indigo-800">
                <span>Estimated Cost</span>
                <span className="bg-indigo-100 text-indigo-900 font-mono text-[10px] font-black px-2 py-0.5 rounded uppercase border border-indigo-300">
                  ▲ ESTIMATED
                </span>
              </div>
              <div className="font-display font-black text-2xl text-indigo-950 font-mono">
                ₹{simResult.estimated_intervention_cost.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] font-medium text-indigo-800">
                Wastage Est: {simResult.estimated_wastage} qtl
              </p>
            </div>

            {/* Confidence Score */}
            <div className="glass-card p-5 rounded-2xl border border-purple-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-purple-800">
                <span>Model Confidence</span>
                <span className="bg-purple-100 text-purple-900 font-mono text-[10px] font-black px-2 py-0.5 rounded uppercase border border-purple-300">
                  SCORE
                </span>
              </div>
              <div className="font-display font-black text-2xl text-purple-950 font-mono">
                {simResult.confidence_score}%
              </div>
              <p className="text-[11px] font-medium text-purple-800">
                Feasibility: {simResult.execution_feasibility}/100
              </p>
            </div>

          </div>

          {/* Baseline vs Projected Market Graph Table */}
          <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-4">
            <h3 className="font-display font-black text-base text-purple-950 flex items-center space-x-2">
              <Scale className="w-5 h-5 text-purple-700" />
              <span>Network Market Node Projections (Cross-Market Spillover)</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-purple-100/70 border-b border-purple-200 text-purple-950 uppercase font-black tracking-wider text-[10px]">
                    <th className="p-3">Mandi Market</th>
                    <th className="p-3 text-right">Baseline Modal Price</th>
                    <th className="p-3 text-right">Simulated Range (Low – High)</th>
                    <th className="p-3 text-right">Simulated Median</th>
                    <th className="p-3 text-center">Price Delta</th>
                    <th className="p-3 text-center">Provenance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100">
                  {simResult.projected_market_results.map((m) => (
                    <tr key={m.market_id} className="hover:bg-purple-50/60 font-medium">
                      <td className="p-3 font-extrabold text-purple-950">{m.market_name}</td>
                      <td className="p-3 text-right font-mono text-purple-900">₹{m.baseline_price.value} / qtl</td>
                      <td className="p-3 text-right font-mono text-purple-800">₹{m.projected_price_low} – ₹{m.projected_price_high}</td>
                      <td className="p-3 text-right font-mono font-black text-purple-950">₹{m.projected_price_median}</td>
                      <td className="p-3 text-center font-mono font-bold text-emerald-700">
                        {m.price_change_pct}%
                      </td>
                      <td className="p-3 text-center">
                        <span className="bg-purple-100 text-purple-900 border border-purple-300 font-mono text-[9px] font-black px-2 py-0.5 rounded uppercase">
                          ⚡ SIMULATED
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Model Assumptions Disclosure Panel */}
          <AssumptionPanel
            assumptions={simResult.assumptions}
            dataProvenance={simResult.data_provenance}
            warnings={simResult.warnings}
          />

          {/* Scenario Comparison View */}
          {comparisonResult && (
            <ScenarioComparison comparisonData={comparisonResult} />
          )}

        </div>
      )}

    </div>
  );
};
