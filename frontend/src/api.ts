const API_BASE = "http://127.0.0.1:8000/api/v1";

export interface ReasonabilityScoreData {
  commodity: string;
  market: string;
  state: string;
  date: string;
  actual_modal_price_rs_quintal: number;
  retail_estimate_rs_kg: number;
  arrival_volume_tonne: number;
  msp_floor_rs_quintal: number;
  reasonability_score: number;
  status: string;
  color_code: string;
  components: {
    s_seasonal: number;
    s_msp: number;
    s_cross_market: number;
    s_arrival_correlation: number;
  };
  weights: {
    w_seasonal: number;
    w_msp: number;
    w_cross_market: number;
    w_arrival_correlation: number;
  };
}

export interface AnomalyItem {
  commodity: string;
  market: string;
  state: string;
  date: string;
  modal_price: number;
  retail_est_per_kg: number;
  arrival_volume_tonne: number;
  reasonability_score: number;
  confidence: number;
  classification: string;
  factors: string[];
}

export interface MarketComparisonItem {
  market: string;
  district: string;
  state: string;
  role: string;
  modal_price_rs_quintal: number;
  retail_est_rs_kg: number;
  arrival_volume_tonne: number;
  reasonability_score: number;
  status: string;
  color_code: string;
}

export interface CitizenReportItem {
  id: number;
  commodity: string;
  market: string;
  state: string;
  retail_price_per_kg: number;
  purchase_location: string;
  notes: string;
  submitted_at: string;
}

export interface AffectedMarketNode {
  market: string;
  role: string;
  projected_price_change_pct: number;
  lag_days: number;
  sequence_order: number;
  impact_severity: string;
}

export interface DigitalTwinSimulationResult {
  commodity: string;
  market: string;
  is_simulation: boolean;
  simulation_label: string;
  inputs: {
    arrival_change_pct: number;
    nearby_market_gap_pct: number;
    msp_baseline_change_pct: number;
  };
  current: {
    price: number;
    retail_est_per_kg: number;
    reasonability_score: number;
    anomaly_risk_level: string;
    arrival_volume_tonne: number;
  };
  projected: {
    price: number;
    retail_est_per_kg: number;
    price_delta_pct: number;
    reasonability_score: number;
    anomaly_risk_level: string;
    anomaly_confidence: number;
    hoarding_signal: number;
    arrival_volume_tonne: number;
    total_affected_markets_count: number;
  };
  affected_markets: AffectedMarketNode[];
  derived_from: {
    arrival_elasticity: number;
    gap_elasticity: number;
    msp_elasticity: number;
    r_squared: number;
    data_window: string;
    methodology: string;
  };
  confidence_note: string;
}

// ==========================================
// MODULE 1: INTERVENTION SIMULATOR TYPES
// ==========================================
export type InterventionType =
  | "buffer_stock_release"
  | "arrival_diversion"
  | "emergency_procurement"
  | "transport_route_optimization"
  | "temporary_storage_release"
  | "inspection_intensification"
  | "mandi_capacity_expansion";

export interface ProvenanceValue {
  value: number;
  unit: string;
  status: "observed" | "estimated" | "simulated";
}

export interface MarketSimResult {
  market_id: string;
  market_name: string;
  baseline_price: ProvenanceValue;
  projected_price_low: number;
  projected_price_median: number;
  projected_price_high: number;
  projected_arrivals: ProvenanceValue;
  price_change_pct: number;
  status: "simulated";
}

export interface InterventionRequest {
  scenario_name: string;
  intervention_type: InterventionType;
  commodity: string;
  origin_market_id?: string;
  target_market_ids?: string[];
  quantity_quintals?: number;
  duration_days: number;
  transport_cost_per_quintal?: number;
  procurement_price_per_quintal?: number;
  inspection_probability?: number;
  notes?: string;
}

export interface InterventionResponse {
  scenario_id: string;
  scenario_name: string;
  commodity: string;
  intervention_type: InterventionType;
  markets_affected: string[];
  baseline_observed_values: Record<string, ProvenanceValue>;
  intervention_parameters: Record<string, any>;
  assumptions: Record<string, any>;
  projected_market_results: MarketSimResult[];
  projected_price_low: number;
  projected_price_median: number;
  projected_price_high: number;
  projected_arrivals: number;
  projected_farmer_realization: ProvenanceValue;
  projected_consumer_price: ProvenanceValue;
  estimated_intervention_cost: number;
  estimated_wastage: number;
  price_spread_change: number;
  volatility_change: number;
  farmer_impact: string;
  consumer_impact: string;
  execution_feasibility: number;
  confidence_score: number;
  confidence_reasons: string[];
  warnings: string[];
  data_provenance: Record<string, string>;
  created_at: string;
}

export interface RankedInterventionItem {
  rank: number;
  scenario_name: string;
  intervention_type: InterventionType;
  intervention_score: number;
  farmer_benefit_score: number;
  consumer_benefit_score: number;
  volatility_reduction_score: number;
  waste_reduction_score: number;
  feasibility_score: number;
  estimated_cost: number;
  farmer_realization_impact: string;
  consumer_price_impact: string;
  uncertainty_level: string;
  reasons_for_ranking: string[];
  risks_and_limitations: string[];
  full_result: InterventionResponse;
}

export interface ScenarioComparisonResponse {
  commodity: string;
  total_scenarios_compared: number;
  ranked_interventions: RankedInterventionItem[];
  comparison_summary: string;
}

// ==========================================
// MODULE 2: FEDERATED EVIDENCE NETWORK TYPES
// ==========================================
export type ReporterRole =
  | "farmer_sale"
  | "mandi_purchase"
  | "wholesaler_purchase"
  | "retailer_purchase"
  | "consumer_purchase"
  | "transport_cost"
  | "storage_cost"
  | "market_condition"
  | "stock_observation";

export interface EvidenceReportSubmission {
  reporter_role: ReporterRole;
  commodity: string;
  variety?: string;
  grade?: string;
  market_id: string;
  market_name?: string;
  state: string;
  district: string;
  reported_price: number;
  quantity?: number;
  unit: string;
  report_date?: string;
  evidence_type?: string;
  approximate_location?: string;
  document_base64?: string;
  notes?: string;
  consent_given: boolean;
}

export interface ConfidenceBreakdown {
  timestamp_validity: number;
  location_consistency: number;
  document_evidence: number;
  peer_agreement: number;
  historical_reliability: number;
  overall_confidence: number;
}

export interface EvidenceReportResponse {
  id: string;
  anonymous_reporter_id: string;
  reporter_role: ReporterRole;
  commodity: string;
  variety: string;
  grade: string;
  market_id: string;
  market_name: string;
  state: string;
  district: string;
  reported_price: number;
  quantity?: number;
  unit: string;
  report_timestamp: string;
  received_at: string;
  approximate_location?: string;
  evidence_type: string;
  document_status: string;
  validation_status: string;
  confidence_score: number;
  confidence_breakdown: ConfidenceBreakdown;
  status_label: string;
}

export interface PriceTransmissionResponse {
  commodity: string;
  state: string;
  district: string;
  market_id: string;
  farmer_sale_price?: number;
  mandi_modal_price?: number;
  retailer_price?: number;
  consumer_price?: number;
  transport_cost_estimate: number;
  storage_cost_estimate: number;
  handling_fees_estimate: number;
  expected_cost_spread: number;
  observed_spread: number;
  unexplained_gap: number;
  pti_score: number;
  report_count: number;
  evidence_quality: "HIGH" | "MEDIUM" | "LOW" | "INSUFFICIENT_EVIDENCE";
  data_freshness: string;
  classification: string;
  confidence_interval: number[];
  cost_assumptions_used: Record<string, string>;
  data_provenance: Record<string, string>;
}

export interface EvidenceHeatmapItem {
  region_id: string;
  state: string;
  district: string;
  commodity: string;
  report_count: number;
  pti_score: number;
  unexplained_gap: number;
  classification: string;
  evidence_quality: string;
  latitude: number;
  longitude: number;
}

export interface EvidenceHeatmapResponse {
  commodity: string;
  regions: EvidenceHeatmapItem[];
  total_reports_aggregated: number;
}

// API CLIENT FUNCTIONS
export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function fetchCategories(): Promise<{ categories: Record<string, string[]>; commodities: string[] }> {
  const res = await fetch(`${API_BASE}/categories`);
  return res.json();
}

export async function fetchReasonabilityScore(commodity: string, market: string): Promise<ReasonabilityScoreData> {
  const res = await fetch(`${API_BASE}/reasonability-score?commodity=${encodeURIComponent(commodity)}&market=${encodeURIComponent(market)}`);
  return res.json();
}

export async function fetchHistory(commodity: string, market: string, days: number = 30) {
  const res = await fetch(`${API_BASE}/history?commodity=${encodeURIComponent(commodity)}&market=${encodeURIComponent(market)}&days=${days}`);
  return res.json();
}

export async function fetchAnomalies(): Promise<AnomalyItem[]> {
  const res = await fetch(`${API_BASE}/anomalies`);
  return res.json();
}

export async function fetchMarketComparison(commodity: string): Promise<{ commodity: string; markets: MarketComparisonItem[] }> {
  const res = await fetch(`${API_BASE}/compare?commodity=${encodeURIComponent(commodity)}`);
  return res.json();
}

export async function simulateDigitalTwin(
  commodity: string,
  market: string,
  arrival_change_pct: number,
  nearby_market_gap_pct: number,
  msp_baseline_change_pct: number
): Promise<DigitalTwinSimulationResult> {
  const res = await fetch(`${API_BASE}/digital-twin/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      commodity,
      market,
      arrival_change_pct,
      nearby_market_gap_pct,
      msp_baseline_change_pct
    })
  });
  return res.json();
}

export async function triggerLiveSync() {
  const res = await fetch(`${API_BASE}/ingest/sync`, {
    method: "POST"
  });
  return res.json();
}

// MODULE 1 API CALLS
export async function simulateIntervention(req: InterventionRequest): Promise<InterventionResponse> {
  const res = await fetch(`${API_BASE}/interventions/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req)
  });
  return res.json();
}

export async function compareInterventions(commodity: string, scenarios: InterventionRequest[]): Promise<ScenarioComparisonResponse> {
  const res = await fetch(`${API_BASE}/interventions/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      commodity,
      market_ids: ["Lasalgaon", "Mumbai", "Delhi"],
      scenarios
    })
  });
  return res.json();
}

export async function fetchInterventionRecommendations(commodity: string, market: string) {
  const res = await fetch(`${API_BASE}/interventions/recommendations?commodity=${encodeURIComponent(commodity)}&market_id=${encodeURIComponent(market)}`);
  return res.json();
}

// MODULE 2 API CALLS
export async function submitEvidenceReport(submission: EvidenceReportSubmission): Promise<EvidenceReportResponse> {
  const res = await fetch(`${API_BASE}/evidence/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(submission)
  });
  return res.json();
}

export async function fetchPriceTransmission(commodity: string, marketId: string, state: string = "Delhi", district: string = "Delhi"): Promise<PriceTransmissionResponse> {
  const res = await fetch(`${API_BASE}/evidence/price-transmission?commodity=${encodeURIComponent(commodity)}&market_id=${encodeURIComponent(marketId)}&state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}`);
  return res.json();
}

export async function fetchEvidenceHeatmap(commodity: string): Promise<EvidenceHeatmapResponse> {
  const res = await fetch(`${API_BASE}/evidence/heatmap?commodity=${encodeURIComponent(commodity)}`);
  return res.json();
}

export async function reviewEvidenceReport(reportId: string, validationStatus: string) {
  const res = await fetch(`${API_BASE}/evidence/reports/${reportId}/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ validation_status: validationStatus })
  });
  return res.json();
}

export async function postChatQuery(query: string, language: string) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, language })
  });
  return res.json();
}
