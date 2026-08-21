import React, { useState, useEffect } from 'react';
import type { EvidenceHeatmapResponse, EvidenceHeatmapItem } from '../api';
import { fetchEvidenceHeatmap } from '../api';
import { MapPin, ShieldCheck, AlertTriangle, Layers, Filter } from 'lucide-react';

interface PriceTransmissionMapProps {
  commodity: string;
}

export const PriceTransmissionMap: React.FC<PriceTransmissionMapProps> = ({ commodity }) => {
  const [heatmapData, setHeatmapData] = useState<EvidenceHeatmapResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadHeatmap = async () => {
      setLoading(true);
      try {
        const res = await fetchEvidenceHeatmap(commodity);
        setHeatmapData(res);
      } catch (err) {
        console.error('Heatmap error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHeatmap();
  }, [commodity]);

  return (
    <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-100 pb-4">
        <div>
          <h3 className="font-display font-black text-xl text-purple-950 flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-purple-700" />
            <span>Regional Price Transmission Heatmap ({commodity})</span>
          </h3>
          <p className="text-xs text-purple-800 font-medium mt-1">
            Aggregated coarse district-level evidence density & PTI scores. Zero household-level data exposed.
          </p>
        </div>

        {heatmapData && (
          <span className="bg-purple-100 text-purple-900 border border-purple-300 font-black text-xs px-3.5 py-1 rounded-full uppercase">
            {heatmapData.total_reports_aggregated} Reports Aggregated
          </span>
        )}
      </div>

      {/* Grid of Regions */}
      {loading ? (
        <div className="p-8 text-center text-xs font-bold text-purple-800">Loading Regional Heatmap Data...</div>
      ) : heatmapData ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
          {heatmapData.regions.map((reg) => (
            <div
              key={reg.region_id}
              className="bg-purple-50/80 p-4 rounded-2xl border border-purple-200 space-y-2 hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-center text-xs">
                <span className="font-black text-purple-950">{reg.district}, {reg.state}</span>
                <span className="text-[10px] font-mono font-black bg-purple-200 text-purple-900 px-2 py-0.5 rounded">
                  {reg.report_count} Reports
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs text-purple-800 font-medium">PTI Score:</span>
                <strong className="font-mono text-xl font-black text-purple-950">{reg.pti_score} / 100</strong>
              </div>

              <div className="text-[11px] text-purple-900 flex justify-between font-mono border-t border-purple-200/60 pt-2">
                <span>Unexplained Gap:</span>
                <strong className="text-purple-950">₹{reg.unexplained_gap} / kg</strong>
              </div>

              <div className="pt-1">
                <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase block text-center border ${
                  reg.classification === 'consistent_with_observed_costs'
                    ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                    : 'bg-amber-100 text-amber-950 border-amber-300'
                }`}>
                  {reg.classification.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : null}

    </div>
  );
};
