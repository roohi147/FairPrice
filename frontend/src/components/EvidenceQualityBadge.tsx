import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, HelpCircle } from 'lucide-react';

interface EvidenceQualityBadgeProps {
  quality: 'HIGH' | 'MEDIUM' | 'LOW' | 'INSUFFICIENT_EVIDENCE' | string;
  reportCount?: number;
}

export const EvidenceQualityBadge: React.FC<EvidenceQualityBadgeProps> = ({ quality, reportCount }) => {
  let badgeStyle = "bg-purple-100 text-purple-900 border-purple-300";
  let icon = <HelpCircle className="w-3.5 h-3.5" />;
  let label = quality;

  if (quality === 'HIGH') {
    badgeStyle = "bg-emerald-100 text-emerald-950 border-emerald-300 shadow-sm";
    icon = <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />;
    label = "HIGH EVIDENCE CONFIDENCE";
  } else if (quality === 'MEDIUM') {
    badgeStyle = "bg-teal-100 text-teal-950 border-teal-300";
    icon = <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />;
    label = "MEDIUM EVIDENCE CONFIDENCE";
  } else if (quality === 'LOW') {
    badgeStyle = "bg-amber-100 text-amber-950 border-amber-300";
    icon = <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />;
    label = "LOW EVIDENCE COVERAGE";
  } else {
    badgeStyle = "bg-slate-100 text-slate-800 border-slate-300";
    icon = <ShieldAlert className="w-3.5 h-3.5 text-slate-600" />;
    label = "INSUFFICIENT EVIDENCE (N < 3)";
  }

  return (
    <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase border ${badgeStyle}`}>
      {icon}
      <span>{label}</span>
      {reportCount !== undefined && (
        <span className="ml-1 opacity-80 font-mono text-[9px]">
          ({reportCount} {reportCount === 1 ? 'Report' : 'Reports'})
        </span>
      )}
    </div>
  );
};
