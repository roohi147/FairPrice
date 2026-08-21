import React from 'react';
import type { ScenarioComparisonResponse } from '../api';
import { Award, ShieldAlert, CheckCircle2, DollarSign, TrendingDown, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

interface ScenarioComparisonProps {
  comparisonData: ScenarioComparisonResponse;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({ comparisonData }) => {
  return (
    <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-purple-100 pb-4">
        <div>
          <h3 className="font-display font-black text-xl text-purple-950 flex items-center space-x-2">
            <Award className="w-5 h-5 text-purple-700" />
            <span>Counterfactual Intervention Ranking & Comparison</span>
          </h3>
          <p className="text-xs text-purple-800 font-medium mt-1">
            {comparisonData.comparison_summary}
          </p>
        </div>

        <span className="bg-purple-100 text-purple-900 border border-purple-300 text-xs font-black px-3 py-1 rounded-full uppercase">
          {comparisonData.total_scenarios_compared} Scenarios Evaluated
        </span>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-sans border-collapse">
          <thead>
            <tr className="bg-purple-100/70 border-b border-purple-200 text-purple-950 uppercase font-black tracking-wider text-[10px]">
              <th className="p-3">Rank</th>
              <th className="p-3">Scenario Name</th>
              <th className="p-3">Type</th>
              <th className="p-3 text-center">InterventionScore</th>
              <th className="p-3 text-center">Farmer Benefit</th>
              <th className="p-3 text-center">Consumer Relief</th>
              <th className="p-3 text-right">Est. Cost</th>
              <th className="p-3 text-center">Uncertainty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-100">
            {comparisonData.ranked_interventions.map((item) => (
              <tr key={item.rank} className="hover:bg-purple-50/60 transition-all font-medium">
                <td className="p-3 font-black text-purple-950">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                    item.rank === 1 ? 'bg-purple-700 text-white shadow' : 'bg-purple-100 text-purple-900'
                  }`}>
                    #{item.rank}
                  </span>
                </td>
                <td className="p-3 font-extrabold text-purple-950">
                  {item.scenario_name}
                  {item.rank === 1 && (
                    <span className="ml-2 text-[9px] bg-emerald-100 text-emerald-900 border border-emerald-300 font-black px-2 py-0.5 rounded-full uppercase">
                      TOP RECOMMENDED
                    </span>
                  )}
                </td>
                <td className="p-3 text-purple-800 font-mono text-[11px]">
                  {item.intervention_type}
                </td>
                <td className="p-3 text-center">
                  <span className="font-mono font-black text-sm text-purple-950 bg-purple-100 px-2.5 py-1 rounded-xl border border-purple-300">
                    {item.intervention_score} / 100
                  </span>
                </td>
                <td className="p-3 text-center font-bold text-emerald-800">
                  {item.farmer_benefit_score} / 100
                </td>
                <td className="p-3 text-center font-bold text-teal-800">
                  {item.consumer_benefit_score} / 100
                </td>
                <td className="p-3 text-right font-mono font-bold text-purple-950">
                  ₹{item.estimated_cost.toLocaleString('en-IN')}
                </td>
                <td className="p-3 text-center">
                  <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase border ${
                    item.uncertainty_level === 'LOW' ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}>
                    {item.uncertainty_level}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};
