import React, { useEffect, useState } from 'react';
import type { ReasonabilityScoreData } from '../api';
import { fetchReasonabilityScore, fetchHistory } from '../api';
import { getTranslation } from '../translations';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { ArrowRight, ChevronDown, TrendingUp, Sparkles, Layers, ShieldAlert, Award } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardProps {
  selectedCommodity: string;
  setSelectedCommodity: (c: string) => void;
  selectedMarket: string;
  setSelectedMarket: (m: string) => void;
  onAskAI: (query: string) => void;
  language: string;
}

export const Dashboard: React.FC<DashboardProps> = ({
  selectedCommodity,
  setSelectedCommodity,
  selectedMarket,
  setSelectedMarket,
  onAskAI,
  language
}) => {
  const t = getTranslation(language);

  // 4 Commodity Categories with 10 items each (40 total)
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

  const categoryNames = Object.keys(categoryMap);

  const findCategory = (item: string) => {
    for (const [cat, list] of Object.entries(categoryMap)) {
      if (list.includes(item)) return cat;
    }
    return "Vegetables";
  };

  const [selectedCategory, setSelectedCategory] = useState<string>(findCategory(selectedCommodity));
  const [chartMode, setChartMode] = useState<'combined' | 'price' | 'arrival'>('combined');

  useEffect(() => {
    setSelectedCategory(findCategory(selectedCommodity));
  }, [selectedCommodity]);

  const handleCategoryChange = (newCat: string) => {
    setSelectedCategory(newCat);
    const firstItem = categoryMap[newCat][0];
    setSelectedCommodity(firstItem);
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

  const [scoreData, setScoreData] = useState<ReasonabilityScoreData | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [scoreRes, historyRes] = await Promise.all([
        fetchReasonabilityScore(selectedCommodity, selectedMarket),
        fetchHistory(selectedCommodity, selectedMarket, 30)
      ]);
      setScoreData(scoreRes);
      setHistoryData(historyRes);
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [selectedCommodity, selectedMarket]);

  useEffect(() => {
    const handleRefresh = () => loadDashboardData();
    window.addEventListener('liveDataRefreshed', handleRefresh);
    return () => window.removeEventListener('liveDataRefreshed', handleRefresh);
  }, [selectedCommodity, selectedMarket]);

  const score = scoreData?.reasonability_score ?? 85.0;
  const isFair = score >= 80.0;
  const isElevated = score >= 50.0 && score < 80.0;

  const translatedCommodityName = t.commodities[selectedCommodity] || selectedCommodity;
  const translatedMandiName = t.mandis[selectedMarket] || selectedMarket;

  // Calculate dynamic min & max for Price Y-axis domain
  const prices = historyData.map(d => d.modal_price).filter(Boolean);
  const minPrice = prices.length ? Math.min(...prices) : 1000;
  const maxPrice = prices.length ? Math.max(...prices) : 5000;
  const priceMargin = Math.max(50, Math.round((maxPrice - minPrice) * 0.15));
  const priceYDomain = [Math.max(0, Math.floor((minPrice - priceMargin) / 50) * 50), Math.ceil((maxPrice + priceMargin) / 50) * 50];

  const avgPrice = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;
  const arrivals = historyData.map(d => d.arrival_volume_tonne).filter(Boolean);
  const latestArrival = arrivals.length ? arrivals[arrivals.length - 1] : 0;

  // Custom Chart Tooltip Component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-white/95 p-3.5 rounded-2xl border border-purple-200 shadow-2xl text-xs space-y-1.5 font-sans backdrop-blur-md">
          <div className="font-extrabold text-purple-950 border-b border-purple-100 pb-1">
            📅 {label}
          </div>
          <div className="flex items-center justify-between space-x-4">
            <span className="text-purple-700 font-bold flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
              <span>Wholesale Price:</span>
            </span>
            <span className="font-extrabold text-purple-950">₹{dataPoint.modal_price} / qtl</span>
          </div>
          <div className="flex items-center justify-between space-x-4">
            <span className="text-teal-700 font-medium">Est. Fair Retail:</span>
            <span className="font-bold text-teal-900">₹{dataPoint.retail_estimate_per_kg || round((dataPoint.modal_price / 100) * 1.25, 2)} / kg</span>
          </div>
          <div className="flex items-center justify-between space-x-4">
            <span className="text-amber-700 font-bold flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span>Arrival Volume:</span>
            </span>
            <span className="font-extrabold text-amber-900">{dataPoint.arrival_volume_tonne} Tonnes</span>
          </div>
        </div>
      );
    }
    return null;
  };

  function round(val: number, decimals: number) {
    return Number(val.toFixed(decimals));
  }

  return (
    <div className="space-y-6">
      
      {/* Category + Commodity + Mandi Dropdown Selector Bar */}
      <div className="glass-card-purple p-5 rounded-3xl flex flex-wrap items-center justify-between gap-4 shadow-lg border border-purple-200/80">
        
        <div className="flex flex-wrap items-center gap-4">
          
          {/* 1. Category Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-black text-purple-900 uppercase tracking-wider">{t.categoryLabel}</span>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="bg-gradient-to-r from-purple-800 to-indigo-800 text-white font-extrabold border border-purple-600 rounded-2xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none appearance-none pr-9 cursor-pointer shadow-md"
              >
                {categoryNames.map((cat) => (
                  <option key={cat} value={cat} className="text-gray-900 bg-white font-bold">
                    {cat === "Vegetables" ? t.catVegetables : cat === "Fruits" ? t.catFruits : cat === "Edible Oils" ? t.catEdibleOils : t.catPulses}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-purple-200 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* 2. Commodity Item Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-black text-purple-900 uppercase tracking-wider">{t.commodityLabel}</span>
            <div className="relative">
              <select
                value={selectedCommodity}
                onChange={(e) => setSelectedCommodity(e.target.value)}
                className="bg-white border-2 border-purple-300 rounded-2xl px-4 py-2.5 text-xs font-extrabold text-purple-950 focus:ring-2 focus:ring-purple-600 focus:outline-none appearance-none pr-9 cursor-pointer shadow-sm hover:border-purple-400"
              >
                {categoryMap[selectedCategory]?.map((item) => (
                  <option key={item} value={item}>
                    {t.commodities[item] || item}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-purple-600 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>

        </div>

        {/* 3. Mandi Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-black text-purple-900 uppercase tracking-wider">{t.mandiLabel}</span>
          <div className="relative">
            <select
              value={selectedMarket}
              onChange={(e) => setSelectedMarket(e.target.value)}
              className="bg-white border-2 border-purple-300 rounded-2xl px-4 py-2.5 text-xs font-extrabold text-purple-950 focus:ring-2 focus:ring-purple-600 focus:outline-none appearance-none pr-9 cursor-pointer shadow-sm hover:border-purple-400"
            >
              {markets.map((m) => (
                <option key={m.name} value={m.name}>
                  {t.mandis[m.name] || `${m.name} APMC (${m.state})`}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-purple-600 absolute right-3 top-3 pointer-events-none" />
          </div>
        </div>

      </div>

      {/* Hero Reasonability Score Dial Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Hero Score Gauge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className={`lg:col-span-5 glass-card-purple p-6 rounded-3xl flex flex-col justify-between relative overflow-hidden ${
            isFair
              ? 'score-glow-purple border-purple-400/80'
              : isElevated
              ? 'score-glow-amber border-amber-400/80'
              : 'score-glow-crimson border-red-400/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-purple-800 flex items-center space-x-1.5">
              <Award className="w-4 h-4 text-purple-600" />
              <span>{t.reasonabilityIndex}</span>
            </span>
            <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
              isFair ? 'bg-purple-100 text-purple-900 border border-purple-300' : isElevated ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-red-100 text-red-900 border border-red-300'
            }`}>
              {scoreData?.status ?? 'CALCULATING'}
            </span>
          </div>

          {/* Big Score Display */}
          <div className="my-6 text-center">
            <div className="relative inline-block">
              <span className={`text-7xl lg:text-8xl font-black font-display tracking-tight ${
                isFair ? 'text-purple-900' : isElevated ? 'text-amber-800' : 'text-red-700'
              }`}>
                {score}
              </span>
              <span className="text-xl font-bold text-purple-400 ml-1">/100</span>
            </div>
            
            <p className="mt-2 text-sm font-extrabold text-purple-950">
              {isFair ? t.fairStatus : isElevated ? t.elevatedStatus : t.severeStatus}
            </p>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-200/80 text-left">
            <div className="bg-purple-50/90 p-3 rounded-2xl border border-purple-200">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-800">{t.modalWholesale}</span>
              <div className="text-lg font-black text-purple-950 mt-0.5">
                ₹{scoreData?.actual_modal_price_rs_quintal ?? '---'} <span className="text-xs text-purple-600 font-normal">/qtl</span>
              </div>
            </div>

            <div className="bg-teal-50/90 p-3 rounded-2xl border border-teal-200">
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-800">{t.estFairRetail}</span>
              <div className="text-lg font-black text-teal-950 mt-0.5">
                ₹{scoreData?.retail_estimate_rs_kg ?? '---'} <span className="text-xs text-teal-600 font-normal">/kg</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onAskAI(`Is ₹${scoreData?.retail_estimate_rs_kg}/kg for ${translatedCommodityName} in ${translatedMandiName} fair today?`)}
            className="mt-4 w-full purple-gradient-btn font-extrabold py-3 px-4 rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-lg"
          >
            <span>{t.askButton}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>

        {/* Component Breakdown Cards */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          
          <div className="glass-card p-5 rounded-3xl flex flex-col justify-between border-l-4 border-l-purple-600">
            <div>
              <div className="flex items-center justify-between text-xs font-black text-purple-900 uppercase">
                <span>{t.seasonalBaseline}</span>
                <span className="text-purple-700 font-black">35% Weight</span>
              </div>
              <div className="text-3xl font-black font-display text-purple-950 mt-2">
                {scoreData?.components.s_seasonal ?? 90} <span className="text-xs text-purple-400 font-normal">/100</span>
              </div>
            </div>
            <p className="text-[11px] text-purple-800/80 font-medium mt-2">{t.seasonalDesc}</p>
          </div>

          <div className="glass-card p-5 rounded-3xl flex flex-col justify-between border-l-4 border-l-teal-600">
            <div>
              <div className="flex items-center justify-between text-xs font-black text-purple-900 uppercase">
                <span>{t.mspCostFloor}</span>
                <span className="text-teal-700 font-black">25% Weight</span>
              </div>
              <div className="text-3xl font-black font-display text-purple-950 mt-2">
                {scoreData?.components.s_msp ?? 85} <span className="text-xs text-purple-400 font-normal">/100</span>
              </div>
            </div>
            <p className="text-[11px] text-purple-800/80 font-medium mt-2">{t.mspDesc} (₹{scoreData?.msp_floor_rs_quintal}/qtl).</p>
          </div>

          <div className="glass-card p-5 rounded-3xl flex flex-col justify-between border-l-4 border-l-indigo-600">
            <div>
              <div className="flex items-center justify-between text-xs font-black text-purple-900 uppercase">
                <span>{t.spatialSpread}</span>
                <span className="text-indigo-700 font-black">20% Weight</span>
              </div>
              <div className="text-3xl font-black font-display text-purple-950 mt-2">
                {scoreData?.components.s_cross_market ?? 80} <span className="text-xs text-purple-400 font-normal">/100</span>
              </div>
            </div>
            <p className="text-[11px] text-purple-800/80 font-medium mt-2">{t.spatialDesc}</p>
          </div>

          <div className="glass-card p-5 rounded-3xl flex flex-col justify-between border-l-4 border-l-amber-500">
            <div>
              <div className="flex items-center justify-between text-xs font-black text-purple-900 uppercase">
                <span>{t.arrivalCorrelation}</span>
                <span className="text-amber-700 font-black">20% Weight</span>
              </div>
              <div className="text-3xl font-black font-display text-purple-950 mt-2">
                {scoreData?.components.s_arrival_correlation ?? 95} <span className="text-xs text-purple-400 font-normal">/100</span>
              </div>
            </div>
            <p className="text-[11px] text-purple-800/80 font-medium mt-2">{t.arrivalDesc}</p>
          </div>

        </div>

      </div>

      {/* REDESIGNED & EASILY UNDERSTANDABLE 30-DAY TREND CHART CARD */}
      <div className="glass-card p-6 rounded-3xl shadow-sm border border-purple-200/80">
        
        {/* Top Header & Chart View Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-purple-100 pb-4">
          <div>
            <h3 className="font-display font-black text-xl text-purple-950 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-700" />
              <span>{t.trendChartTitle}</span>
            </h3>
            <p className="text-xs text-purple-800 mt-0.5">
              {t.trendChartSub}: <strong className="text-purple-950">{translatedCommodityName}</strong> ({translatedMandiName})
            </p>
          </div>

          {/* Mode Switcher Buttons */}
          <div className="flex items-center bg-purple-100/70 p-1.5 rounded-2xl border border-purple-200 text-xs font-bold">
            <button
              onClick={() => setChartMode('combined')}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                chartMode === 'combined' ? 'bg-white text-purple-950 shadow font-black' : 'text-purple-800 hover:text-purple-950'
              }`}
            >
              Price + Volume (Combined)
            </button>
            <button
              onClick={() => setChartMode('price')}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                chartMode === 'price' ? 'bg-white text-purple-950 shadow font-black' : 'text-purple-800 hover:text-purple-950'
              }`}
            >
              Price Curve Only (₹)
            </button>
            <button
              onClick={() => setChartMode('arrival')}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                chartMode === 'arrival' ? 'bg-white text-amber-900 shadow font-black' : 'text-purple-800 hover:text-purple-950'
              }`}
            >
              Arrival Bars Only (Tonnes)
            </button>
          </div>
        </div>

        {/* Quick Statistics Metric Pills */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-purple-100/60 p-3.5 rounded-2xl border border-purple-200">
            <span className="text-[10px] font-black uppercase text-purple-800">Current Modal Price</span>
            <div className="text-base font-black text-purple-950 mt-0.5">
              ₹{scoreData?.actual_modal_price_rs_quintal ?? minPrice} /qtl
            </div>
          </div>
          <div className="bg-indigo-50/70 p-3.5 rounded-2xl border border-indigo-200">
            <span className="text-[10px] font-black uppercase text-indigo-800">30-Day Avg Price</span>
            <div className="text-base font-black text-indigo-950 mt-0.5">
              ₹{avgPrice} /qtl
            </div>
          </div>
          <div className="bg-teal-50/70 p-3.5 rounded-2xl border border-teal-200">
            <span className="text-[10px] font-black uppercase text-teal-800">30-Day Price Range</span>
            <div className="text-base font-black text-teal-950 mt-0.5">
              ₹{minPrice} – ₹{maxPrice}
            </div>
          </div>
          <div className="bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200">
            <span className="text-[10px] font-black uppercase text-amber-900">Latest Arrival Volume</span>
            <div className="text-base font-black text-amber-950 mt-0.5">
              {latestArrival} Tonnes
            </div>
          </div>
        </div>

        {/* Clean, Non-Overlapping Composed Chart Container */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={historyData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="purplePriceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.0}/>
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" vertical={false} />

              <XAxis
                dataKey="arrival_date"
                tick={{ fontSize: 11, fill: '#6b21a8' }}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : val;
                }}
              />

              {/* Left Y-Axis for Price */}
              {(chartMode === 'combined' || chartMode === 'price') && (
                <YAxis
                  yAxisId="left"
                  domain={priceYDomain}
                  tick={{ fontSize: 11, fill: '#6d28d9', fontWeight: 700 }}
                  tickFormatter={(val) => `₹${val}`}
                  axisLine={false}
                  tickLine={false}
                  label={{ value: 'Wholesale Modal Price (₹/quintal)', angle: -90, position: 'insideLeft', fill: '#6d28d9', fontSize: 11, fontWeight: 800 }}
                />
              )}

              {/* Right Y-Axis for Arrival Volume */}
              {(chartMode === 'combined' || chartMode === 'arrival') && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#d97706', fontWeight: 700 }}
                  tickFormatter={(val) => `${val}T`}
                  axisLine={false}
                  tickLine={false}
                  label={{ value: 'Mandi Arrival Volume (Tonnes)', angle: 90, position: 'insideRight', fill: '#d97706', fontSize: 11, fontWeight: 800 }}
                />
              )}

              <Tooltip content={<CustomTooltip />} />

              {/* Arrival Volume Bars */}
              {(chartMode === 'combined' || chartMode === 'arrival') && (
                <Bar
                  yAxisId="right"
                  dataKey="arrival_volume_tonne"
                  name="Arrival Volume (Tonnes)"
                  fill="#f59e0b"
                  opacity={0.5}
                  barSize={12}
                  radius={[4, 4, 0, 0]}
                />
              )}

              {/* Price Area Fill */}
              {(chartMode === 'combined' || chartMode === 'price') && (
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="modal_price"
                  fill="url(#purplePriceGrad)"
                  stroke="none"
                />
              )}

              {/* Price Line */}
              {(chartMode === 'combined' || chartMode === 'price') && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="modal_price"
                  name="Modal Price (₹/qtl)"
                  stroke="#7c3aed"
                  strokeWidth={3.5}
                  dot={false}
                  activeDot={{ r: 6, fill: '#7c3aed', stroke: '#ffffff', strokeWidth: 2.5 }}
                />
              )}

            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Footer Bar */}
        <div className="mt-4 pt-3 border-t border-purple-100 flex flex-wrap items-center justify-between text-xs text-purple-800 font-medium">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <span className="w-4 h-1 bg-purple-600 rounded-full"></span>
              <span className="font-extrabold text-purple-950">Wholesale Price Curve (₹/quintal)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-amber-500/60 rounded"></span>
              <span className="font-extrabold text-purple-950">Arrival Volume Bars (Tonnes)</span>
            </div>
          </div>

          <span className="text-[11px] italic text-purple-500">
            Source: Official AGMARKNET Mandi Daily Time-Series
          </span>
        </div>

      </div>

    </div>
  );
};
