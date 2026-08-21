from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from enum import Enum

class InterventionType(str, Enum):
    BUFFER_STOCK_RELEASE = "buffer_stock_release"
    ARRIVAL_DIVERSION = "arrival_diversion"
    EMERGENCY_PROCUREMENT = "emergency_procurement"
    TRANSPORT_ROUTE_OPTIMIZATION = "transport_route_optimization"
    TEMPORARY_STORAGE_RELEASE = "temporary_storage_release"
    INSPECTION_INTENSIFICATION = "inspection_intensification"
    MANDI_CAPACITY_EXPANSION = "mandi_capacity_expansion"

class ValueProvenance(str, Enum):
    OBSERVED = "observed"
    ESTIMATED = "estimated"
    SIMULATED = "simulated"

class ProvenanceValue(BaseModel):
    value: float
    unit: str
    status: ValueProvenance

class InterventionRequest(BaseModel):
    scenario_name: str = Field(..., description="Descriptive name for the scenario")
    intervention_type: InterventionType
    commodity: str = Field("Onion", description="Target commodity name")
    origin_market_id: Optional[str] = Field("Lasalgaon", description="Origin mandi ID or name")
    target_market_ids: Optional[List[str]] = Field(["Mumbai", "Delhi"], description="Target mandi IDs")
    quantity_quintals: Optional[float] = Field(10000.0, ge=0, description="Quantity in quintals")
    duration_days: int = Field(14, ge=1, le=180, description="Intervention duration in days")
    transport_cost_per_quintal: Optional[float] = Field(120.0, ge=0, description="Transport cost Rs/quintal")
    procurement_price_per_quintal: Optional[float] = Field(2200.0, ge=0, description="Procurement price Rs/quintal")
    inspection_probability: Optional[float] = Field(0.75, ge=0.0, le=1.0, description="Inspection probability (0-1)")
    notes: Optional[str] = None
    
    # Model Parameter Overrides
    alpha_sensitivity_override: Optional[float] = None
    elasticity_override: Optional[float] = None

class MarketSimResult(BaseModel):
    market_id: str
    market_name: str
    baseline_price: ProvenanceValue
    projected_price_low: float
    projected_price_median: float
    projected_price_high: float
    projected_arrivals: ProvenanceValue
    price_change_pct: float
    status: ValueProvenance = ValueProvenance.SIMULATED

class InterventionResponse(BaseModel):
    scenario_id: str
    scenario_name: str
    commodity: str
    intervention_type: InterventionType
    markets_affected: List[str]
    baseline_observed_values: Dict[str, ProvenanceValue]
    intervention_parameters: Dict[str, Any]
    assumptions: Dict[str, Any]
    projected_market_results: List[MarketSimResult]
    projected_price_low: float
    projected_price_median: float
    projected_price_high: float
    projected_arrivals: float
    projected_farmer_realization: ProvenanceValue
    projected_consumer_price: ProvenanceValue
    estimated_intervention_cost: float
    estimated_wastage: float
    price_spread_change: float
    volatility_change: float
    farmer_impact: str
    consumer_impact: str
    execution_feasibility: float
    confidence_score: float
    confidence_reasons: List[str]
    warnings: List[str]
    data_provenance: Dict[str, str]
    created_at: str

class ScenarioComparisonRequest(BaseModel):
    commodity: str = Field("Onion")
    market_ids: List[str] = Field(["Lasalgaon", "Mumbai", "Delhi"])
    scenarios: List[InterventionRequest]

class RankedInterventionItem(BaseModel):
    rank: int
    scenario_name: str
    intervention_type: InterventionType
    intervention_score: float
    farmer_benefit_score: float
    consumer_benefit_score: float
    volatility_reduction_score: float
    waste_reduction_score: float
    feasibility_score: float
    estimated_cost: float
    farmer_realization_impact: str
    consumer_price_impact: str
    uncertainty_level: str
    reasons_for_ranking: List[str]
    risks_and_limitations: List[str]
    full_result: InterventionResponse

class ScenarioComparisonResponse(BaseModel):
    commodity: str
    total_scenarios_compared: int
    ranked_interventions: List[RankedInterventionItem]
    comparison_summary: str

class AssumptionsValidationRequest(BaseModel):
    commodity: str
    quantity_quintals: Optional[float] = None
    duration_days: int
    price_per_quintal: Optional[float] = None
    market_ids: List[str]

class AssumptionsValidationResponse(BaseModel):
    is_valid: bool
    warnings: List[str]
    errors: List[str]
    adjusted_assumptions: Dict[str, Any]
