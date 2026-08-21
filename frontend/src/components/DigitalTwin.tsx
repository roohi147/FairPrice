import React, { useEffect, useState } from 'react';
import type { DigitalTwinSimulationResult } from '../api';
import { simulateDigitalTwin } from '../api';
import { getTranslation } from '../translations';
import { PropagationNetwork } from './PropagationNetwork';
import { ElasticityMethodologyPanel } from './ElasticityMethodologyPanel';
import { Sliders, Zap, AlertTriangle, ArrowRight, ShieldAlert, Layers, RefreshCw, ChevronDown, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface DigitalTwinProps {
  selectedCommodity: string;
  setSelectedCommodity: (c: string) => void;
  selectedMarket: string;
  setSelectedMarket: (m: string) => void;
  language: string;
}

export const DigitalTwin: React.FC<DigitalTwinProps> = ({
  selectedCommodity,
  setSelectedCommodity,
  selectedMarket,
  setSelectedMarket,
  language
}) => {
  const t = getTranslation(language);

  // Sliders state
  const [arrivalChangePct, setArrivalChangePct] = useState<number>(-20);
  const [nearbyMarketGapPct, setNearbyMarketGapPct] = useState<number>(15);
  const [mspBaselineChangePct, setMspBaselineChangePct] = useState<number>(5);

  const [simResult, setSimResult] = useState<DigitalTwinSimulationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  const categoryMap: Record<string, string[]> = {
    "Vegetables": [
      "Onion", "Tomato", "Potato", "Green Chilli", "Brinjal",
      "Cabbage", "Cauliflower", "Okra/Bhindi", "Garlic", "Ginger"
    ],
    "Fruits": [
      "Apple", "Banana", "Mango", "Orange", "Papaya",
      "Pomegranate", "Guava", "Watermelon", "Grapes", "Pineapple"
    ],
    "Edible Oils": [
      "Mustard Oil", "Groundnut Oil", "Sunflower Oil", "Soybean Oil", "Palm Oil",
      "Coconut Oil", "Sesame Oil", "Rice Bran Oil", "Cottonseed Oil", "Olive Oil"
    ],
    "Pulses (Dals)": [
      "Tur/Arhar Dal", "Chana Dal", "Moong Dal", "Urad Dal", "Masoor Dal",
      "Rajma", "Kabuli Chana", "Black Gram", "Green Gram", "Matar/Peas"
    ]
  };

  const markets = [
    { name: "Azadpur", state: "Delhi" },
    { name: "Lasalgaon", state: "Maharashtra" },
    { name: "Kolar", state: "Karnataka" },
    { name: "Agra", state: "Uttar Pradesh" },
    { name: "Indore", state: "Madhya Pradesh" },
    { name: "Chennai", state: "Tamil Nadu" },
    { name: "Mumbai", state: "Maharashtra" },
    { name: "Bengaluru", state: "Karnataka" }
  ];

  const runSimulation = async () => {
    setLoading(true);
    setIsSimulating(true);
    try {
      const res = await simulateDigitalTwin(
        selectedCommodity,
        selectedMarket,
        arrivalChangePct,
        nearbyMarketGapPct,
        mspBaselineChangePct
      );
      setSimResult(res);
    } catch (err) {
      console.error("Digital Twin simulation error:", err);
    } finally {
      setLoading(false);
      setTimeout(() => setIsSimulating(false), 800);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [selectedCommodity, selectedMarket]);

  const curr = simResult?.current;
  const proj = simResult?.projected;

  // Semantic color coding for risk badge
  let riskColor = "bg-purple-100 text-purple-900 border-purple-300";
  if (proj?.anomaly_risk_level === "SEVERE") {
    riskColor = "bg-red-100 text-red-900 border-red-300 shadow-md";
  } else if (proj?.anomaly_risk_level === "HIGH") {
    riskColor = "bg-amber-100 text-amber-900 border-amber-300 shadow-md";
  } else if (proj?.anomaly_risk_level === "MEDIUM") {
    riskColor = "bg-yellow-100 text-yellow-900 border-yellow-300";
  }

  const translatedCommodityName = t.commodities[selectedCommodity] || selectedCommodity;
  const translatedMandiName = t.mandis[selectedMarket] || selectedMarket;

  return (
    <div className="space-y-6">
      
      {/* Colorful Light Simulation-Mode Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-violet-700 to-indigo-800 p-5 rounded-3xl text-white shadow-xl shadow-purple-900/20 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center font-extrabold text-2xl shadow-lg">
            🔮
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-display font-black text-xl text-white">
                Price Shock Digital Twin Simulator
              </h2>
              <span className="bg-white/20 border border-white/40 text-purple-100 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Live Scenario Engine — Computed Real AGMARKNET Data
              </span>
            </div>
            <p className="text-xs text-purple-100/90 font-medium">
              Interactive scenario engine projecting market shock propagation using empirical AGMARKNET elasticity matrices
            </p>
          </div>
        </div>

        <button
          onClick={runSimulation}
          className="bg-white text-purple-950 hover:bg-purple-50 font-extrabold text-xs px-4 py-2.5 rounded-2xl flex items-center space-x-2 shadow-lg transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Re-Simulate</span>
        </button>
      </div>

      {/* 1a. Current State Header Bar */}
      <div className="glass-card-purple p-4 rounded-3xl border border-purple-200/80 flex flex-wrap items-center justify-between gap-4 text-xs font-extrabold">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-purple-900 font-black">{t.commodityLabel}</span>
            <select
              value={selectedCommodity}
              onChange={(e) => setSelectedCommodity(e.target.value)}
              className="bg-white border-2 border-purple-300 text-purple-950 rounded-xl px-3 py-1.5 focus:outline-none font-extrabold shadow-sm"
            >
              {Object.values(categoryMap).flat().map((c) => (
                <option key={c} value={c}>{t.commodities[c] || c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-purple-900 font-black">{t.mandiLabel}</span>
            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              className="bg-white border-2 border-purple-300 text-purple-950 rounded-xl px-3 py-1.5 focus:outline-none font-extrabold shadow-sm"
            >
              {markets.map((m) => (
                <option key={m.name} value={m.name}>{t.mandis[m.name] || m.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-purple-950">
          <div>
            <span className="text-purple-700 font-bold">Current Price: </span>
            <strong className="text-purple-950 text-sm">₹{curr?.price ?? '---'} / qtl</strong>
          </div>
          <div>
            <span className="text-purple-700 font-bold">Current FPRI Score: </span>
            <strong className="text-purple-900 text-sm">{curr?.reasonability_score ?? '---'} / 100</strong>
          </div>
        </div>
      </div>

      {/* Grid: 1b. What-If Scenario Panel + 1c. Projected Impact Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1b. What-If Scenario Sliders Panel */}
        <div className="lg:col-span-6 glass-card p-6 rounded-3xl border border-purple-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-purple-100 pb-3">
              <h3 className="font-display font-black text-base text-purple-950 flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-purple-700" />
                <span>What-If Shock Scenarios</span>
              </h3>
              <span className="text-[10px] font-extrabold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-200">
                Interactive Levers
              </span>
            </div>

            <div className="space-y-5 my-4">
              
              {/* Slider 1: Arrival Change */}
              <div>
                <div className="flex justify-between text-xs font-extrabold text-purple-950 mb-1">
                  <span>Arrival Volume Change (% Supply Shock)</span>
                  <span className="font-mono font-black text-purple-900 bg-purple-100 px-2.5 py-0.5 rounded-xl border border-purple-300">
                    {arrivalChangePct >= 0 ? `+${arrivalChangePct}` : arrivalChangePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  step="5"
                  value={arrivalChangePct}
                  onChange={(e) => setArrivalChangePct(Number(e.target.value))}
                  className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                />
                <div className="flex justify-between text-[10px] text-purple-700 font-mono mt-1 font-bold">
                  <span>-50% (Severe Contraction)</span>
                  <span>0%</span>
                  <span>+50% (Surplus Arrival)</span>
                </div>
              </div>

              {/* Slider 2: Nearby Market Gap */}
              <div>
                <div className="flex justify-between text-xs font-extrabold text-purple-950 mb-1">
                  <span>Nearby Market Price Divergence Gap</span>
                  <span className="font-mono font-black text-purple-900 bg-purple-100 px-2.5 py-0.5 rounded-xl border border-purple-300">
                    {nearbyMarketGapPct >= 0 ? `+${nearbyMarketGapPct}` : nearbyMarketGapPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  step="5"
                  value={nearbyMarketGapPct}
                  onChange={(e) => setNearbyMarketGapPct(Number(e.target.value))}
                  className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                />
                <div className="flex justify-between text-[10px] text-purple-700 font-mono mt-1 font-bold">
                  <span>-30%</span>
                  <span>0% (Arbitrage Equilibrium)</span>
                  <span>+30% (Regional Imbalance)</span>
                </div>
              </div>

              {/* Slider 3: MSP / Baseline Change */}
              <div>
                <div className="flex justify-between text-xs font-extrabold text-purple-950 mb-1">
                  <span>MSP / Seasonal Policy Baseline Shift</span>
                  <span className="font-mono font-black text-purple-900 bg-purple-100 px-2.5 py-0.5 rounded-xl border border-purple-300">
                    {mspBaselineChangePct >= 0 ? `+${mspBaselineChangePct}` : mspBaselineChangePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="1"
                  value={mspBaselineChangePct}
                  onChange={(e) => setMspBaselineChangePct(Number(e.target.value))}
                  className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                />
                <div className="flex justify-between text-[10px] text-purple-700 font-mono mt-1 font-bold">
                  <span>-15% (Floor Reduction)</span>
                  <span>0%</span>
                  <span>+15% (MSP Hike)</span>
                </div>
              </div>

            </div>
          </div>

          <button
            onClick={runSimulation}
            disabled={loading}
            className="w-full mt-4 purple-gradient-btn font-extrabold py-3 px-4 rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-lg"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>[ SIMULATE SHOCK PROJECTION ]</span>
          </button>
        </div>

        {/* 1c. Projected Impact Panel */}
        <div className="lg:col-span-6 glass-card p-6 rounded-3xl border border-purple-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-purple-100 pb-3">
              <h3 className="font-display font-black text-base text-purple-950">
                PROJECTED IMPACT
              </h3>
              <span className={`text-xs font-black px-3.5 py-1 rounded-full uppercase border ${riskColor}`}>
                {proj?.anomaly_risk_level ?? 'LOW'} RISK
              </span>
            </div>

            <div className="space-y-4 my-2">
              
              {/* Metric 1: Price Shift */}
              <div className="bg-purple-50/90 p-4 rounded-2xl border border-purple-200 flex items-center justify-between">
                <span className="text-xs font-extrabold text-purple-900">Wholesale Price Shift</span>
                <div className="text-sm font-mono font-black text-purple-950 flex items-center space-x-2">
                  <span className="text-purple-700">₹{curr?.price}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-500" />
                  <span className="text-purple-950 text-base font-black">₹{proj?.price}</span>
                  <span className="text-xs font-black text-amber-700">({proj?.price_delta_pct}% Δ)</span>
                </div>
              </div>

              {/* Metric 2: FPRI Score Impact */}
              <div className="bg-purple-50/90 p-4 rounded-2xl border border-purple-200 flex items-center justify-between">
                <span className="text-xs font-extrabold text-purple-900">FPRI Reasonability Score</span>
                <div className="text-sm font-mono font-black flex items-center space-x-2">
                  <span className="text-purple-700">{curr?.reasonability_score}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-500" />
                  <span className={`text-base font-black ${
                    (proj?.reasonability_score ?? 80) >= 80 ? 'text-purple-900' : (proj?.reasonability_score ?? 50) >= 50 ? 'text-amber-800' : 'text-red-700'
                  }`}>
                    {proj?.reasonability_score} / 100
                  </span>
                </div>
              </div>

              {/* Metric 3: Hoarding Signal & Anomaly Confidence */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-amber-50/90 p-3.5 rounded-2xl border border-amber-200">
                  <span className="text-[10px] font-black text-amber-900 uppercase">Hoarding Signal Index</span>
                  <div className="text-base font-black text-amber-950 font-mono mt-0.5">
                    {proj?.hoarding_signal ?? 0.20} <span className="text-[10px] text-amber-700 font-normal">/ 1.0</span>
                  </div>
                </div>

                <div className="bg-indigo-50/90 p-3.5 rounded-2xl border border-indigo-200">
                  <span className="text-[10px] font-black text-indigo-900 uppercase">Anomaly Confidence</span>
                  <div className="text-base font-black text-indigo-950 font-mono mt-0.5">
                    {proj?.anomaly_confidence ?? 25}%
                  </div>
                </div>
              </div>

              {/* Metric 4: Affected Markets Count Link */}
              <div className="bg-purple-100/90 p-4 rounded-2xl border border-purple-300 flex items-center justify-between text-xs font-extrabold text-purple-950">
                <span>Estimated Downstream Affected Markets:</span>
                <span className="bg-purple-800 text-white px-3.5 py-1 rounded-full font-black font-mono">
                  {proj?.total_affected_markets_count ?? 5} Mandi Nodes
                </span>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* 1d. Market Propagation Network Diagram */}
      {simResult && (
        <PropagationNetwork
          originMarket={selectedMarket}
          commodity={selectedCommodity}
          affectedMarkets={simResult.affected_markets}
          isSimulating={isSimulating}
        />
      )}

      {/* 1f. Methodology Transparency Link / Expandable Panel */}
      {simResult && (
        <ElasticityMethodologyPanel
          commodity={selectedCommodity}
          market={selectedMarket}
          derivedFrom={simResult.derived_from}
        />
      )}

    </div>
  );
};
