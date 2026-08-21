import pytest
from app.database import init_db, SessionLocal
from app.services.citizen_evidence import submit_citizen_evidence_report
from app.schemas.evidence import EvidenceReportSubmission, ReporterRole
from app.services.price_transmission import calculate_price_transmission_integrity
from app.services.federated_aggregation import aggregate_market_evidence

@pytest.fixture(scope="module")
def db_session():
    init_db()
    db = SessionLocal()
    yield db
    db.close()

def test_citizen_evidence_submission(db_session):
    sub = EvidenceReportSubmission(
        reporter_role=ReporterRole.CONSUMER_PURCHASE,
        commodity="Tomato",
        market_id="Azadpur",
        state="Delhi",
        district="Delhi",
        reported_price=38.0,
        quantity=3.0,
        unit="INR/kg",
        approximate_location="Dwarka, Delhi",
        consent_given=True
    )
    res = submit_citizen_evidence_report(db_session, sub)

    assert res.id is not None
    assert res.anonymous_reporter_id.startswith("anon_")
    assert res.confidence_score > 0
    assert res.confidence_breakdown.timestamp_validity > 0
    assert res.validation_status is not None

def test_price_transmission_integrity_calculation(db_session):
    pti = calculate_price_transmission_integrity(
        db_session,
        commodity="Tomato",
        market_id="Azadpur",
        state="Delhi",
        district="Delhi"
    )

    assert pti.pti_score >= 0 and pti.pti_score <= 100
    assert pti.expected_cost_spread > 0
    assert pti.observed_spread >= 0
    assert pti.classification is not None
    assert pti.data_provenance["mandi_modal_price"] is not None

def test_federated_market_aggregation(db_session):
    agg = aggregate_market_evidence(db_session, "Tomato", "Azadpur")
    assert agg["commodity"] == "Tomato"
    assert "farmer_aggregate" in agg
    assert "consumer_aggregate" in agg
