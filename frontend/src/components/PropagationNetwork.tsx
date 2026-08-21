import React from 'react';
import type { AffectedMarketNode } from '../api';
import { ArrowDown, Network, Clock, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface PropagationNetworkProps {
  originMarket: string;
  commodity: string;
  affectedMarkets: AffectedMarketNode[];
  isSimulating?: boolean;
}

export const PropagationNetwork: React.FC<PropagationNetworkProps> = ({
  originMarket,
  commodity,
  affectedMarkets,
  isSimulating
}) => {
  return (
    <div className="glass-card p-6 rounded-3xl border border-purple-200/80">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6 pb-4 border-b border-purple-100">
        <div>
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-purple-700 animate-pulse" />
            <h3 className="font-display font-black text-lg text-purple-950">
              Cross-Market Shock Propagation Network
            </h3>
          </div>
          <p className="text-xs text-purple-800/80 font-medium mt-1">
            Empirical trade-flow chain deriving propagation lag (days) & impact magnitude from historical AGMARKNET co-movement
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-black text-purple-950 bg-purple-100 px-3.5 py-1.5 rounded-2xl border border-purple-300">
          <Network className="w-4 h-4 text-purple-700" />
          <span>{affectedMarkets.length} Connected Trade Nodes</span>
        </div>
      </div>

      {/* Connected Network Nodes Chain */}
      <div className="relative flex flex-col items-center space-y-4 max-w-xl mx-auto py-2">
        {affectedMarkets.map((node, index) => {
          const isOrigin = node.sequence_order === 0;
          const isPositive = node.projected_price_change_pct >= 0;
          const absDelta = Math.abs(node.projected_price_change_pct);

          // Color severity
          let badgeBg = "bg-purple-50/90 border-purple-300 text-purple-950";
          let textColor = "text-purple-800 font-extrabold";
          if (absDelta > 15) {
            badgeBg = "bg-red-50/90 border-red-300 text-red-950 shadow-md";
            textColor = "text-red-700 font-black";
          } else if (absDelta > 5) {
            badgeBg = "bg-amber-50/90 border-amber-300 text-amber-950 shadow-md";
            textColor = "text-amber-800 font-black";
          }

          return (
            <React.Fragment key={index}>
              
              {/* Connector Arrow (Except top origin) */}
              {!isOrigin && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.3, duration: 0.3 }}
                  className="flex flex-col items-center space-y-0.5 text-purple-600 py-1"
                >
                  <div className="w-1 h-6 bg-gradient-to-b from-purple-600 to-purple-400 animate-pulse rounded-full"></div>
                  <div className="text-[10px] font-mono font-black bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300 text-purple-950 flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-purple-700" />
                    <span>+{node.lag_days} Days Lag</span>
                  </div>
                  <ArrowDown className="w-4 h-4 text-purple-600 mt-0.5" />
                </motion.div>
              )}

              {/* Market Node Card */}
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.35, duration: 0.4 }}
                className={`w-full max-w-md p-4 rounded-2xl border transition-all flex items-center justify-between ${
                  isOrigin
                    ? 'bg-gradient-to-r from-purple-800 via-violet-700 to-indigo-800 border-purple-500 text-white shadow-xl ring-2 ring-purple-400'
                    : badgeBg
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm ${
                    isOrigin ? 'bg-white text-purple-950' : 'bg-purple-200/80 text-purple-950 border border-purple-300'
                  }`}>
                    {isOrigin ? '⚓' : `#${node.sequence_order}`}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`font-display font-black text-base ${isOrigin ? 'text-white' : 'text-purple-950'}`}>
                        {node.market}
                      </span>
                      {isOrigin && (
                        <span className="bg-white text-purple-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                          ORIGIN HUB
                        </span>
                      )}
                    </div>
                    <span className={`text-[11px] font-bold ${isOrigin ? 'text-purple-100' : 'text-purple-700'}`}>
                      {node.role}
                    </span>
                  </div>
                </div>

                {/* Impact Readout */}
                <div className="text-right">
                  <div className={`text-base font-black font-mono ${isOrigin ? 'text-white' : textColor}`}>
                    {isPositive ? '+' : ''}{node.projected_price_change_pct}%
                  </div>
                  <span className={`text-[10px] font-bold uppercase ${isOrigin ? 'text-purple-200' : 'text-purple-700'}`}>
                    {node.lag_days === 0 ? 'Immediate' : `+${node.lag_days} days lag`}
                  </span>
                </div>
              </motion.div>

            </React.Fragment>
          );
        })}
      </div>

    </div>
  );
};
