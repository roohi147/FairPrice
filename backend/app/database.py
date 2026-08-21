from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, Text, Index
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime
from app.config import settings

# Engine setup
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class MandiRecord(Base):
    __tablename__ = "mandi_records"

    id = Column(Integer, primary_key=True, index=True)
    state = Column(String, index=True)
    district = Column(String, index=True)
    market = Column(String, index=True)
    commodity = Column(String, index=True)
    variety = Column(String, default="Standard")
    grade = Column(String, default="FAQ")
    arrival_date = Column(String, index=True) # YYYY-MM-DD
    arrival_volume_tonne = Column(Float, default=100.0) # Tonnes arriving in mandi
    min_price = Column(Float)   # Rs / quintal
    max_price = Column(Float)   # Rs / quintal
    modal_price = Column(Float) # Rs / quintal
    source = Column(String, default="AGMARKNET / data.gov.in")
    fetched_at = Column(DateTime, default=datetime.utcnow)
    is_cached_fallback = Column(Boolean, default=False)

class AnomalyLog(Base):
    __tablename__ = "anomaly_logs"

    id = Column(Integer, primary_key=True, index=True)
    commodity = Column(String, index=True)
    market = Column(String, index=True)
    state = Column(String)
    date = Column(String, index=True)
    actual_modal_price = Column(Float)
    expected_modal_price = Column(Float)
    arrival_volume_tonne = Column(Float)
    reasonability_score = Column(Float)
    anomaly_confidence = Column(Float)
    classification_label = Column(String) # e.g. "possible hoarding pattern", "likely weather shock", "normal"
    top_factors = Column(Text) # JSON string of factors
    flagged_at = Column(DateTime, default=datetime.utcnow)

class CitizenReport(Base):
    __tablename__ = "citizen_reports"

    id = Column(Integer, primary_key=True, index=True)
    commodity = Column(String, index=True)
    market = Column(String)
    state = Column(String)
    retail_price_per_kg = Column(Float)
    purchase_location = Column(String)
    notes = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    user_submitted = Column(Boolean, default=True)

class MarketElasticityCoefficient(Base):
    __tablename__ = "market_elasticity_coefficients"

    id = Column(Integer, primary_key=True, index=True)
    commodity = Column(String, index=True)
    market = Column(String, index=True)
    coefficient_type = Column(String) # e.g., "arrival_elasticity", "nearby_gap_elasticity", "msp_sensitivity"
    value = Column(Float)             # Elasticity value (e.g. -0.42)
    r_squared = Column(Float)         # Regression R^2 fit (e.g. 0.81)
    sample_size = Column(Integer)     # Number of 365 daily observations used
    last_computed_at = Column(DateTime, default=datetime.utcnow)

# ==========================================
# MODULE 1: INTERVENTION SIMULATOR DB MODEL
# ==========================================
class InterventionScenario(Base):
    __tablename__ = "intervention_scenarios"

    id = Column(String, primary_key=True, index=True) # UUID
    scenario_name = Column(String, index=True)
    commodity = Column(String, index=True)
    intervention_type = Column(String, index=True) # e.g. buffer_stock_release, arrival_diversion, emergency_procurement
    input_parameters_json = Column(Text)
    assumptions_json = Column(Text)
    baseline_json = Column(Text)
    result_json = Column(Text)
    confidence_score = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    created_by = Column(String, default="Authority Analyst")

    __table_args__ = (
        Index('idx_interv_comm_type', 'commodity', 'intervention_type'),
    )

# ==========================================
# MODULE 2: FEDERATED EVIDENCE NETWORK DB MODELS
# ==========================================
class EvidenceReport(Base):
    __tablename__ = "evidence_reports"

    id = Column(String, primary_key=True, index=True) # UUID
    anonymous_reporter_id = Column(String, index=True)
    reporter_role = Column(String, index=True) # farmer_sale, mandi_purchase, wholesaler_purchase, retailer_purchase, consumer_purchase, transport_cost, storage_cost, market_condition, stock_observation
    commodity = Column(String, index=True)
    variety = Column(String, default="FAQ")
    grade = Column(String, default="FAQ")
    market_id = Column(String, index=True)
    market_name = Column(String)
    state = Column(String, index=True)
    district = Column(String, index=True)
    reported_price = Column(Float)
    quantity = Column(Float, nullable=True)
    unit = Column(String, default="INR/kg")
    report_timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    received_at = Column(DateTime, default=datetime.utcnow)
    approximate_location = Column(String, nullable=True) # Coarse district/region string, no exact GPS
    evidence_type = Column(String, default="receipt") # receipt, invoice, physical_observation, verbal
    document_hash = Column(String, nullable=True, index=True)
    document_status = Column(String, default="unverified") # unverified, verified_format, invalid_format
    validation_status = Column(String, default="submitted", index=True) # submitted, pending_review, partially_verified, verified, rejected, needs_more_information
    confidence_score = Column(Float, default=50.0)
    confidence_breakdown_json = Column(Text, nullable=True)
    metadata_json = Column(Text, nullable=True)

    __table_args__ = (
        Index('idx_ev_comm_mkt_role', 'commodity', 'market_id', 'reporter_role'),
    )

class EvidenceAggregate(Base):
    __tablename__ = "evidence_aggregates"

    id = Column(String, primary_key=True, index=True) # UUID
    commodity = Column(String, index=True)
    market_id = Column(String, index=True)
    state = Column(String, index=True)
    district = Column(String, index=True)
    aggregation_period = Column(String, default="daily") # daily, weekly
    farmer_sale_median = Column(Float, nullable=True)
    mandi_price_median = Column(Float, nullable=True)
    retailer_price_median = Column(Float, nullable=True)
    consumer_price_median = Column(Float, nullable=True)
    expected_cost_spread = Column(Float, nullable=True)
    observed_spread = Column(Float, nullable=True)
    unexplained_gap = Column(Float, nullable=True)
    pti_score = Column(Float, nullable=True) # Price Transmission Integrity Score (0-100)
    report_count = Column(Integer, default=0)
    confidence_score = Column(Float, default=0.0)
    result_json = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    __table_args__ = (
        Index('idx_evagg_comm_mkt', 'commodity', 'market_id'),
    )

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
