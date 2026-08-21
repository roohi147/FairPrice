from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from enum import Enum

class ReporterRole(str, Enum):
    FARMER_SALE = "farmer_sale"
    MANDI_PURCHASE = "mandi_purchase"
    WHOLESALER_PURCHASE = "wholesaler_purchase"
    RETAILER_PURCHASE = "retailer_purchase"
    CONSUMER_PURCHASE = "consumer_purchase"
    TRANSPORT_COST = "transport_cost"
    STORAGE_COST = "storage_cost"
    MARKET_CONDITION = "market_condition"
    STOCK_OBSERVATION = "stock_observation"

class ValidationStatus(str, Enum):
    SUBMITTED = "submitted"
    PENDING_REVIEW = "pending_review"
    PARTIALLY_VERIFIED = "partially_verified"
    VERIFIED = "verified"
    REJECTED = "rejected"
    NEEDS_MORE_INFORMATION = "needs_more_information"

class EvidenceQuality(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    INSUFFICIENT_EVIDENCE = "INSUFFICIENT_EVIDENCE"

class TransmissionClassification(str, Enum):
    CONSISTENT_WITH_OBSERVED_COSTS = "consistent_with_observed_costs"
    INSUFFICIENT_EVIDENCE = "insufficient_evidence"
    POSSIBLE_TRANSMISSION_GAP = "possible_transmission_gap"
    POSSIBLE_MARKET_DISTORTION = "possible_market_distortion"
    REQUIRES_AUTHORITY_REVIEW = "requires_authority_review"

class EvidenceReportSubmission(BaseModel):
    reporter_role: ReporterRole
    commodity: str = Field(..., description="Target commodity name")
    variety: Optional[str] = "FAQ"
    grade: Optional[str] = "FAQ"
    market_id: str = Field(..., description="Mandi ID or name")
    market_name: Optional[str] = None
    state: str = Field(..., description="State name")
    district: str = Field(..., description="District name")
    reported_price: float = Field(..., gt=0, description="Price reported in INR")
    quantity: Optional[float] = Field(None, ge=0, description="Quantity sold/purchased")
    unit: str = Field("INR/kg", description="Unit: INR/kg or INR/quintal")
    report_date: Optional[str] = Field(None, description="Date YYYY-MM-DD")
    evidence_type: Optional[str] = "receipt"
    approximate_location: Optional[str] = Field(None, description="Coarse region/district text only, no exact home coordinates")
    document_base64: Optional[str] = Field(None, description="Optional receipt file base64 string")
    notes: Optional[str] = None
    consent_given: bool = Field(True, description="Consent to use anonymized report data")

class ConfidenceBreakdown(BaseModel):
    timestamp_validity: float
    location_consistency: float
    document_evidence: float
    peer_agreement: float
    historical_reliability: float
    overall_confidence: float

class EvidenceReportResponse(BaseModel):
    id: str
    anonymous_reporter_id: str
    reporter_role: ReporterRole
    commodity: str
    variety: str
    grade: str
    market_id: str
    market_name: str
    state: str
    district: str
    reported_price: float
    quantity: Optional[float]
    unit: str
    report_timestamp: str
    received_at: str
    approximate_location: Optional[str]
    evidence_type: str
    document_status: str
    validation_status: ValidationStatus
    confidence_score: float
    confidence_breakdown: ConfidenceBreakdown
    status_label: str

class PriceTransmissionResponse(BaseModel):
    commodity: str
    state: str
    district: str
    market_id: str
    farmer_sale_price: Optional[float]
    mandi_modal_price: Optional[float]
    retailer_price: Optional[float]
    consumer_price: Optional[float]
    transport_cost_estimate: float
    storage_cost_estimate: float
    handling_fees_estimate: float
    expected_cost_spread: float
    observed_spread: float
    unexplained_gap: float
    pti_score: float # Price Transmission Integrity (0-100)
    report_count: int
    evidence_quality: EvidenceQuality
    data_freshness: str
    classification: TransmissionClassification
    confidence_interval: List[float]
    cost_assumptions_used: Dict[str, str]
    data_provenance: Dict[str, str]

class EvidenceHeatmapItem(BaseModel):
    region_id: str
    state: str
    district: str
    commodity: str
    report_count: int
    pti_score: float
    unexplained_gap: float
    classification: TransmissionClassification
    evidence_quality: EvidenceQuality
    latitude: float
    longitude: float

class EvidenceHeatmapResponse(BaseModel):
    commodity: str
    regions: List[EvidenceHeatmapItem]
    total_reports_aggregated: int

class DocumentVerificationRequest(BaseModel):
    report_id: Optional[str] = None
    document_base64: Optional[str] = None
    file_type: Optional[str] = "image/jpeg"

class DocumentVerificationResponse(BaseModel):
    document_hash: str
    status: str
    confidence_boost: float
    metadata_stripped: bool
    warnings: List[str]
