import React, { useEffect, useState } from 'react';
import type { AnomalyItem } from '../api';
import { fetchAnomalies } from '../api';
import { AlertTriangle, TrendingUp, ShieldAlert, ArrowDownRight, ArrowUpRight, Filter, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export const AnomalyFeed: React.FC = () => {
  const [anomalies, setAnomalies] = useState<AnomalyItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const data = await fetchAnomalies();
      setAnomalies(data);
    } catch (err) {
      console.error("Error loading anomaly feed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Feed Header */}
      <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-amberAlert" />
            <h2 className="font-display font-extrabold text-xl text-gray-900">
              Live Mandi Anomaly & Hoarding Alert Feed
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Ranked by Isolation Forest ML confidence score & price-arrival volume divergence signatures
          </p>
        </div>

        <button
          onClick={loadFeed}
          className="flex items-center space-x-2 bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Alerts</span>
        </button>
      </div>

      {/* Anomalies List */}
      {loading ? (
        <div className="glass-card p-8 rounded-3xl text-center text-sm text-gray-500 animate-pulse">
          Running Isolation Forest residual detection across launch mandis...
        </div>
      ) : anomalies.length === 0 ? (
        <div className="glass-card p-8 rounded-3xl text-center text-sm text-gray-600">
          No severe pricing anomalies detected today across launch mandis.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {anomalies.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass-card p-5 rounded-2xl border border-amber-500/20 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-base font-extrabold font-display text-gray-900">
                      {item.market} ({item.state})
                    </span>
                    <span className="bg-sand-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      {item.commodity}
                    </span>
                  </div>

                  <span className="bg-amber-100 text-amber-900 text-xs font-extrabold px-2.5 py-1 rounded-full flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                    <span>{item.confidence}% Confidence</span>
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 bg-sand-50 p-3 rounded-xl text-left border border-sand-200">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500">Modal Price</span>
                    <div className="text-sm font-black text-gray-900">₹{item.modal_price}/qtl</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500">Est. Retail</span>
                    <div className="text-sm font-black text-emerald-800">₹{item.retail_est_per_kg}/kg</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500">FPRI Score</span>
                    <div className="text-sm font-black text-red-600">{item.reasonability_score}/100</div>
                  </div>
                </div>

                {/* Factors Breakdown */}
                <div className="mt-3 space-y-1">
                  <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">Top Drivers:</span>
                  {item.factors.map((f, i) => (
                    <div key={i} className="text-xs text-gray-600 flex items-start space-x-1.5">
                      <span className="text-amber-700 font-bold">•</span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                <span className="font-semibold uppercase tracking-wider text-amber-900">
                  Tag: {item.classification}
                </span>
                <span>{item.date}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

    </div>
  );
};
