import React, { useEffect, useState } from 'react';
import type { MarketComparisonItem, PriceTransmissionResponse } from '../api';
import { fetchMarketComparison, fetchPriceTransmission } from '../api';
import { PriceSpreadWaterfall } from './PriceSpreadWaterfall';
import { PriceTransmissionMap } from './PriceTransmissionMap';
import { MapPin, ArrowRightLeft, TrendingUp, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const MarketComparison: React.FC = () => {
  const [selectedCommodity, setSelectedCommodity] = useState<string>("Tomato");
  const [data, setData] = useState<MarketComparisonItem[]>([]);
  const [ptiData, setPtiData] = useState<PriceTransmissionResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const commodities = ["Onion", "Tomato", "Potato", "Tur/Arhar Dal", "Mustard Oil"];

  useEffect(() => {
    async function loadComparison() {
      setLoading(true);
      try {
        const res = await fetchMarketComparison(selectedCommodity);
        setData(res.markets);

        const pti = await fetchPriceTransmission(selectedCommodity, "Azadpur", "Delhi", "Delhi");
        setPtiData(pti);
      } catch (err) {
        console.error("Comparison load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadComparison();
  }, [selectedCommodity]);

  return (
    <div className="space-y-6">
      
      {/* Header & Selector */}
      <div className="glass-card p-6 rounded-3xl border border-purple-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ArrowRightLeft className="w-6 h-6 text-purple-700" />
            <h2 className="font-display font-black text-2xl text-purple-950">
              Cross-Market Spatial Arbitrage & Price Transmission Matrix
            </h2>
          </div>
          <p className="text-xs text-purple-800 font-medium mt-1">
            Compare origin supply mandis vs metro consumption hubs to detect spatial transport spreads and transmission gaps.
          </p>
        </div>

        {/* Commodity Selector Buttons */}
        <div className="flex flex-wrap gap-2">
          {commodities.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCommodity(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCommodity === c
                  ? 'bg-purple-700 text-white shadow-md'
                  : 'bg-purple-100/70 text-purple-900 hover:bg-purple-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Price Transmission Integrity Waterfall Chart */}
      {ptiData && (
        <PriceSpreadWaterfall transmissionData={ptiData} />
      )}

      {/* Regional Price Transmission Map */}
      <PriceTransmissionMap commodity={selectedCommodity} />

      {/* Mandi Comparison Table */}
      <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-4">
        <h3 className="font-display font-black text-base text-purple-950 flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-purple-700" />
          <span>Launch APMC Mandi Price & FPRI Score Matrix</span>
        </h3>

        {loading ? (
          <div className="p-8 text-center text-xs font-bold text-purple-800">Loading Mandi Comparison Matrix...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="bg-purple-100/70 border-b border-purple-200 text-purple-950 uppercase font-black text-[10px]">
                  <th className="p-3">Mandi Market</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-right">Modal Price (Wholesale)</th>
                  <th className="p-3 text-right">Est. Retail Price</th>
                  <th className="p-3 text-right">Arrival Volume</th>
                  <th className="p-3 text-center">FPRI Score</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-100 font-medium">
                {data.map((m) => (
                  <tr key={m.market} className="hover:bg-purple-50/60">
                    <td className="p-3 font-extrabold text-purple-950">{m.market} ({m.state})</td>
                    <td className="p-3 text-purple-800 text-[11px]">{m.role}</td>
                    <td className="p-3 text-right font-mono font-bold text-purple-950">₹{m.modal_price_rs_quintal} / qtl</td>
                    <td className="p-3 text-right font-mono text-purple-900">₹{m.retail_est_rs_kg} / kg</td>
                    <td className="p-3 text-right font-mono text-purple-800">{m.arrival_volume_tonne} Tonnes</td>
                    <td className="p-3 text-center font-mono font-black text-purple-950">{m.reasonability_score} / 100</td>
                    <td className="p-3 text-center">
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase border ${
                        m.status === 'FAIR' ? 'bg-emerald-100 text-emerald-950 border-emerald-300' : 'bg-amber-100 text-amber-950 border-amber-300'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
