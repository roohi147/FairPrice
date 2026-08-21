import React, { useState } from 'react';
import type { EvidenceReportResponse } from '../api';
import { reviewEvidenceReport } from '../api';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Eye, Lock } from 'lucide-react';

interface EvidenceReviewPanelProps {
  reports: EvidenceReportResponse[];
  onStatusUpdated?: () => void;
}

export const EvidenceReviewPanel: React.FC<EvidenceReviewPanelProps> = ({ reports, onStatusUpdated }) => {
  const [selectedReport, setSelectedReport] = useState<EvidenceReportResponse | null>(null);

  const handleUpdateStatus = async (reportId: string, status: string) => {
    try {
      await reviewEvidenceReport(reportId, status);
      if (onStatusUpdated) onStatusUpdated();
      if (selectedReport && selectedReport.id === reportId) {
        setSelectedReport({ ...selectedReport, validation_status: status });
      }
    } catch (err) {
      console.error('Review error:', err);
    }
  };

  return (
    <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-6 font-sans">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-purple-100 pb-4">
        <div>
          <h3 className="font-display font-black text-xl text-purple-950 flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-purple-700" />
            <span>Authority Evidence Review & Validation Workflow</span>
          </h3>
          <p className="text-xs text-purple-800 font-medium mt-1">
            Enforcement authorities can review flagged evidence submissions without exposing private identity data.
          </p>
        </div>
      </div>

      {/* Reports Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-purple-100/70 border-b border-purple-200 text-purple-950 uppercase font-black text-[10px]">
              <th className="p-3">Report ID</th>
              <th className="p-3">Role</th>
              <th className="p-3">Commodity & Mandi</th>
              <th className="p-3 text-right">Reported Price</th>
              <th className="p-3 text-center">Confidence</th>
              <th className="p-3 text-center">Validation Status</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-100 font-medium">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-purple-50/60">
                <td className="p-3 font-mono font-bold text-purple-950 text-[11px]">
                  {r.id.substring(0, 8)}...
                </td>
                <td className="p-3 text-purple-900 capitalize">
                  {r.reporter_role.replace('_', ' ')}
                </td>
                <td className="p-3 text-purple-950 font-bold">
                  {r.commodity} — {r.market_name} ({r.district})
                </td>
                <td className="p-3 text-right font-mono font-bold text-purple-950">
                  ₹{r.reported_price} {r.unit}
                </td>
                <td className="p-3 text-center font-mono font-black text-purple-950">
                  {r.confidence_score} / 100
                </td>
                <td className="p-3 text-center">
                  <span className="bg-purple-100 text-purple-900 border border-purple-300 font-mono text-[9px] font-black px-2 py-0.5 rounded uppercase">
                    {r.validation_status}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <button
                      onClick={() => handleUpdateStatus(r.id, 'verified')}
                      className="bg-emerald-600 text-white hover:bg-emerald-700 text-[10px] font-bold px-2 py-1 rounded"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(r.id, 'rejected')}
                      className="bg-rose-600 text-white hover:bg-rose-700 text-[10px] font-bold px-2 py-1 rounded"
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};
