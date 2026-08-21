import React, { useState } from 'react';
import type { ReporterRole, EvidenceReportSubmission, EvidenceReportResponse } from '../api';
import { submitEvidenceReport } from '../api';
import { Upload, CheckCircle2, ShieldCheck, Lock, AlertCircle, FileText } from 'lucide-react';

interface CitizenEvidenceFormProps {
  commodity: string;
  market: string;
  onSuccess?: (report: EvidenceReportResponse) => void;
}

export const CitizenEvidenceForm: React.FC<CitizenEvidenceFormProps> = ({
  commodity: initialCommodity,
  market: initialMarket,
  onSuccess
}) => {
  const [role, setRole] = useState<ReporterRole>('consumer_purchase');
  const [commodity, setCommodity] = useState(initialCommodity);
  const [marketId, setMarketId] = useState(initialMarket);
  const [stateName, setStateName] = useState('Maharashtra');
  const [districtName, setDistrictName] = useState('Nashik');
  const [price, setPrice] = useState<number>(32.5);
  const [quantity, setQuantity] = useState<number>(5);
  const [unit, setUnit] = useState('INR/kg');
  const [approxLocation, setApproxLocation] = useState('Nashik District Suburbs');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [fileBase64, setFileBase64] = useState<string | undefined>(undefined);
  const [fileName, setFileName] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<EvidenceReportResponse | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit.');
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      alert('Consent is required to submit anonymized evidence.');
      return;
    }

    setLoading(true);
    try {
      const submission: EvidenceReportSubmission = {
        reporter_role: role,
        commodity,
        market_id: marketId,
        state: stateName,
        district: districtName,
        reported_price: price,
        quantity,
        unit,
        approximate_location: approxLocation,
        document_base64: fileBase64,
        notes,
        consent_given: consent
      };

      const res = await submitEvidenceReport(submission);
      setSubmittedReport(res);
      if (onSuccess) onSuccess(res);
    } catch (err) {
      console.error('Evidence submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card p-6 rounded-3xl border border-purple-200/80 space-y-6 font-sans">
      
      {/* Form Header */}
      <div className="border-b border-purple-100 pb-4">
        <div className="flex items-center space-x-2">
          <span className="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase">
            Module 2 — Citizen-Mandi Evidence Network
          </span>
          <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
            <Lock className="w-3 h-3 text-emerald-700" />
            <span>Zero Personal Data Stored</span>
          </span>
        </div>
        <h3 className="font-display font-black text-xl text-purple-950 mt-1">
          Submit Crowdsourced Price & Transaction Evidence
        </h3>
        <p className="text-xs text-purple-800 mt-1">
          Farmers, retailers, and consumers can submit sale prices and receipts. Submissions receive a deterministic 5-factor Confidence Score.
        </p>
      </div>

      {submittedReport ? (
        <div className="bg-emerald-50/90 border border-emerald-300 p-6 rounded-2xl space-y-4 text-emerald-950">
          <div className="flex items-center space-x-2 font-black text-base text-emerald-950">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <span>Evidence Submission Verified & Accepted!</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div>Report ID: <strong>{submittedReport.id}</strong></div>
            <div>Anon Reporter ID: <strong>{submittedReport.anonymous_reporter_id}</strong></div>
            <div>Validation Status: <strong className="uppercase">{submittedReport.validation_status}</strong></div>
            <div>Confidence Score: <strong className="text-sm font-black text-emerald-900">{submittedReport.confidence_score} / 100</strong></div>
          </div>

          {/* 5-factor Breakdown */}
          <div className="bg-white/80 p-3 rounded-xl border border-emerald-200 text-[11px] font-sans space-y-1">
            <strong className="font-black text-emerald-950 uppercase">5-Factor Confidence Score Breakdown:</strong>
            <div className="grid grid-cols-2 gap-1 text-[10px]">
              <div>Timestamp Validity: {submittedReport.confidence_breakdown.timestamp_validity}/100</div>
              <div>Location Consistency: {submittedReport.confidence_breakdown.location_consistency}/100</div>
              <div>Document Evidence: {submittedReport.confidence_breakdown.document_evidence}/100</div>
              <div>Peer Agreement: {submittedReport.confidence_breakdown.peer_agreement}/100</div>
            </div>
          </div>

          <button
            onClick={() => setSubmittedReport(null)}
            className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950"
          >
            Submit Another Report
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Reporter Role */}
            <div>
              <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Your Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as ReporterRole)}
                className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="farmer_sale">Farmer (Sale Price)</option>
                <option value="mandi_purchase">Mandi Trader (Purchase)</option>
                <option value="retailer_purchase">Retailer (Wholesale Purchase)</option>
                <option value="consumer_purchase">Consumer (Retail Purchase)</option>
                <option value="transport_cost">Logistics Transporter</option>
              </select>
            </div>

            {/* Commodity */}
            <div>
              <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Commodity</label>
              <input
                type="text"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 outline-none"
              />
            </div>

            {/* Mandi Market */}
            <div>
              <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Associated Mandi / Market</label>
              <input
                type="text"
                value={marketId}
                onChange={(e) => setMarketId(e.target.value)}
                className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 outline-none"
              />
            </div>

            {/* Reported Price */}
            <div>
              <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Price Paid / Sold (INR)</label>
              <input
                type="number"
                step="0.1"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 outline-none"
              />
            </div>

            {/* Unit */}
            <div>
              <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 outline-none"
              >
                <option value="INR/kg">INR / kg</option>
                <option value="INR/quintal">INR / quintal</option>
              </select>
            </div>

            {/* Approximate Location */}
            <div>
              <label className="block text-[11px] font-bold text-purple-900 uppercase mb-1">Coarse Region / District</label>
              <input
                type="text"
                value={approxLocation}
                onChange={(e) => setApproxLocation(e.target.value)}
                placeholder="e.g. Nashik District Suburbs"
                className="w-full bg-white/90 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-950 outline-none"
              />
            </div>

          </div>

          {/* Optional Receipt Attachment */}
          <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200 space-y-2">
            <label className="block text-[11px] font-bold text-purple-950 uppercase flex items-center space-x-1">
              <Upload className="w-3.5 h-3.5 text-purple-700" />
              <span>Attach Receipt or Invoice Image (Optional — Boosts Confidence Score +25 pts)</span>
            </label>

            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              className="text-xs text-purple-900 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-purple-700 file:text-white hover:file:bg-purple-800"
            />
            {fileName && (
              <span className="text-[10px] text-purple-900 font-mono font-bold block">
                Attached: {fileName}
              </span>
            )}
          </div>

          {/* Privacy Consent Checkbox */}
          <div className="flex items-start space-x-2 pt-2 text-[11px] text-purple-900 font-medium">
            <input
              type="checkbox"
              id="privacy-consent"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-purple-700"
            />
            <label htmlFor="privacy-consent" className="cursor-pointer">
              I consent to submitting this price report to the Federated Evidence Network.
              I understand that no personal home address, full name, or exact GPS coordinates will ever be stored or publicly exposed.
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full purple-gradient-btn text-white font-black text-xs py-3.5 rounded-2xl shadow-md disabled:opacity-50"
          >
            {loading ? 'Submitting & Verifying...' : 'SUBMIT EVIDENCE REPORT'}
          </button>

        </form>
      )}

    </div>
  );
};
