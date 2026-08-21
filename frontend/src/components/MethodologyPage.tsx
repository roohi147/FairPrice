import React from 'react';
import { BookOpen, ShieldCheck, Scale, Award } from 'lucide-react';

export const MethodologyPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto font-sans">
      
      {/* Hero Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 text-white shadow-xl border border-purple-700/50">
        <div className="flex items-center space-x-2 text-purple-200 font-black text-xs uppercase tracking-widest mb-2">
          <BookOpen className="w-4 h-4 text-purple-300" />
          <span>Published Mathematical Whitepaper</span>
        </div>
        <h1 className="font-display font-black text-3xl md:text-4xl text-white">
          The FairPrice Reasonability Index™ (FPRI)
        </h1>
        <p className="text-sm text-purple-100 mt-2 max-w-2xl leading-relaxed font-medium">
          A fully deterministic, explainable mathematical formula for assessing essential agricultural commodity price reasonability across Indian APMC mandis. Zero black-box predictions.
        </p>
      </div>

      {/* Main Equation Box */}
      <div className="glass-card p-8 rounded-3xl border-2 border-purple-300/80 text-center shadow-sm">
        <span className="text-xs font-black uppercase tracking-widest text-purple-900">
          CORE FPRI COMPOSITE EQUATION
        </span>

        <div className="my-6 p-6 bg-purple-50/90 rounded-2xl border border-purple-200 font-mono text-base md:text-lg font-black text-purple-950 overflow-x-auto shadow-inner">
          {"R(c, m, t) = 0.35 × S_seasonal + 0.25 × S_msp + 0.20 × S_cross_market + 0.20 × S_arrival_correlation"}
        </div>

        <p className="text-xs text-purple-800 max-w-2xl mx-auto font-bold">
          The composite index R ∈ [0, 100] evaluates actual wholesale modal price against four orthogonal economic axes.
        </p>
      </div>

      {/* 4 Components Detailed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-purple-700 border border-purple-200/80">
          <span className="text-xs font-black uppercase tracking-wider text-purple-900">Component 1 • 35% Weight</span>
          <h3 className="font-display font-black text-lg text-purple-950 mt-1">Seasonal Baseline Deviation (S_seasonal)</h3>
          <p className="text-xs text-purple-900 font-medium mt-2 leading-relaxed">
            Measures actual modal price against a 30-day time-series baseline. Price surges beyond seasonal historical standard deviations decay exponentially from 100 toward 0.
          </p>
          <div className="mt-3 p-3 bg-purple-50 rounded-xl text-xs font-mono font-bold text-purple-950 border border-purple-200">
            {"S_seasonal = 100 × exp(-max(0, δ)^2 / 2)"}
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-indigo-700 border border-purple-200/80">
          <span className="text-xs font-black uppercase tracking-wider text-indigo-900">Component 2 • 25% Weight</span>
          <h3 className="font-display font-black text-lg text-purple-950 mt-1">MSP & Economic Floor (S_msp)</h3>
          <p className="text-xs text-purple-900 font-medium mt-2 leading-relaxed">
            Compares price relative to official CACP Minimum Support Price (MSP) + 15% estimated freight cost floor. Prices between 1.0x and 1.4x MSP receive a perfect score of 100.
          </p>
          <div className="mt-3 p-3 bg-indigo-50 rounded-xl text-xs font-mono font-bold text-indigo-950 border border-indigo-200">
            {"P_floor = P_MSP + C_freight"}
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-violet-700 border border-purple-200/80">
          <span className="text-xs font-black uppercase tracking-wider text-violet-900">Component 3 • 20% Weight</span>
          <h3 className="font-display font-black text-lg text-purple-950 mt-1">Spatial Market Spread (S_cross_market)</h3>
          <p className="text-xs text-purple-900 font-medium mt-2 leading-relaxed">
            Compares local consumption mandi price (e.g., Delhi, Chennai) against connected origin supply hubs (e.g. Lasalgaon for Onion, Kolar for Tomato). Markups over 30% trigger spread penalties.
          </p>
          <div className="mt-3 p-3 bg-violet-50 rounded-xl text-xs font-mono font-bold text-violet-950 border border-violet-200">
            {"Spread = (P_metro - P_origin) / P_origin"}
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border-l-4 border-l-purple-700 border border-purple-200/80">
          <span className="text-xs font-black uppercase tracking-wider text-purple-900">Component 4 • 20% Weight</span>
          <h3 className="font-display font-black text-lg text-purple-950 mt-1">Arrival Volume Divergence (S_arrival_correlation)</h3>
          <p className="text-xs text-purple-900 font-medium mt-2 leading-relaxed">
            Detects cartel hoarding signatures: Price rising rapidly over 7 days while mandi arrival volume stays flat or drops without weather crop damage.
          </p>
          <div className="mt-3 p-3 bg-purple-50 rounded-xl text-xs font-mono font-bold text-purple-950 border border-purple-200">
            {"H = ΔP × (1 - ΔV) (if ΔP > 0, ΔV ≤ 0)"}
          </div>
        </div>

      </div>

      {/* Grounded LLM Safeguards */}
      <div className="glass-card p-6 rounded-3xl border border-purple-200 bg-purple-50/80">
        <h3 className="font-display font-black text-lg text-purple-950 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-purple-700" />
          <span>Zero-Hallucination LLM Architecture</span>
        </h3>
        <p className="text-xs text-purple-900 font-medium mt-2 leading-relaxed">
          In FairPrice AI, the Claude LLM acts strictly as a natural language synthesizer for numbers computed by our deterministic Python pipeline. The model calls tools (get_reasonability_score, get_anomaly_details) and is prompt-constrained to state ONLY figures returned by function execution traces. Every output is tagged as OBSERVED, ESTIMATED, or SIMULATED.
        </p>
      </div>

    </div>
  );
};
