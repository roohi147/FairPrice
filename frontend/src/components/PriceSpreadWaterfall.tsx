import React from 'react';
import type { PriceTransmissionResponse } from '../api';
import { EvidenceQualityBadge } from './EvidenceQualityBadge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { ShieldCheck, AlertCircle, Info, Scale, ArrowRight } from 'lucide-react';

interface PriceSpreadWaterfallProps {
  transmissionData: PriceTransmissionResponse;
}

export const PriceSpreadWaterfall: React.FC<PriceSpreadWaterfallProps> = ({ transmissionData }) => {
  const chartData = [
    { stage: '1. Farmer Price', price: transmissionData.farmer_sale_price || 18.0, type: 'base', color: '#059669' },
    { stage: '2. Mandi Wholesale', price: transmissionData.mandi_modal_price || 24.0, type: 'base', color: '#7c3aed' },
    { stage: '3. Transport', price: transmissionData.transport_cost_estimate || 1.2, type: 'cost', color: '#6366f1' },
    { stage: '4. Storage & Fees', price: (transmissionData.storage_cost_estimate || 0.65) + (transmissionData.handling_fees_estimate || 0.45), type: 'cost', color: '#8b5cf6' },
    { stage: '5. Retail Margin (15%)', price: Math.round((transmissionData.mandi_modal_price || 24) * 0.15), type: 'cost', color: '#a855f7' },
    { stage: '6. Consumer Price', price: transmissionData.consumer_price || 35.0, type: 'final', color: '#0d9488' },
    { stage: '7. Unexplained Gap', price: Math.max(0, transmissionData.unexplained_gap || 0), type: 'gap', color: '#e11d48' }
  ];

  return (
    <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
              Price Transmission Integrity (PTI)
            </span>
            <EvidenceQualityBadge quality={transmissionData.evidence_quality} reportCount={transmissionData.report_count} />
          </div>
          <h3 className="font-display font-black text-xl text-purple-950 mt-1">
            Farmer-to-Consumer Price Transmission Breakdown
          </h3>
          <p className="text-xs text-purple-800 font-medium mt-0.5">
            Mandi: <strong>{transmissionData.market_id}</strong> ({transmissionData.district}, {transmissionData.state}) — Commodity: <strong>{transmissionData.commodity}</strong>
          </p>
        </div>

        {/* PTI Score Badge */}
        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-4 rounded-2xl border border-purple-700 shadow-md text-right">
          <div className="text-[10px] uppercase font-bold text-purple-200">PTI Integrity Score</div>
          <div className="font-display font-black text-3xl text-white font-mono">
            {transmissionData.pti_score} <span className="text-xs text-purple-300 font-normal">/ 100</span>
          </div>
          <div className="text-[10px] font-bold text-purple-300 capitalize mt-0.5">
            {transmissionData.classification.replace(/_/g, ' ')}
          </div>
        </div>
      </div>

      {/* Recharts Waterfall */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" vertical={false} />
            <XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#4c1d95', fontWeight: 700 }} interval={0} angle={-15} textAnchor="end" />
            <YAxis tick={{ fontSize: 10, fill: '#4c1d95', fontWeight: 700 }} unit=" ₹/kg" />
            <Tooltip
              formatter={(val: number) => [`₹${val} / kg`, 'Value']}
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '1rem', borderColor: '#c4b5fd', fontSize: '11px', fontWeight: 'bold' }}
            />
            <Bar dataKey="price" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Cost Breakdown Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-sans text-xs">
        <div className="bg-purple-50 p-3 rounded-2xl border border-purple-200">
          <span className="text-[10px] font-bold text-purple-800 uppercase block">Expected Spread</span>
          <strong className="text-base text-purple-950 font-mono font-black">₹{transmissionData.expected_cost_spread} / kg</strong>
          <span className="text-[9px] text-purple-700 block mt-0.5">Transport + Storage + Fees + Margin</span>
        </div>

        <div className="bg-teal-50 p-3 rounded-2xl border border-teal-200">
          <span className="text-[10px] font-bold text-teal-800 uppercase block">Observed Spread</span>
          <strong className="text-base text-teal-950 font-mono font-black">₹{transmissionData.observed_spread} / kg</strong>
          <span className="text-[9px] text-teal-700 block mt-0.5">Consumer Price - Farmer Price</span>
        </div>

        <div className="bg-rose-50 p-3 rounded-2xl border border-rose-200">
          <span className="text-[10px] font-bold text-rose-800 uppercase block">Unexplained Gap</span>
          <strong className="text-base text-rose-950 font-mono font-black">₹{transmissionData.unexplained_gap} / kg</strong>
          <span className="text-[9px] text-rose-700 block mt-0.5">Observed Spread - Expected Spread</span>
        </div>

        <div className="bg-indigo-50 p-3 rounded-2xl border border-indigo-200">
          <span className="text-[10px] font-bold text-indigo-800 uppercase block">Data Provenance</span>
          <strong className="text-xs text-indigo-950 font-black block mt-1">{transmissionData.data_freshness}</strong>
          <span className="text-[9px] text-indigo-700 block">AGMARKNET + Crowdsourced Reports</span>
        </div>
      </div>

    </div>
  );
};
