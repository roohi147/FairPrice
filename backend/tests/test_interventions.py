import pytest
from app.database import init_db, SessionLocal
from app.services.intervention_simulator import run_intervention_simulation, compare_and_rank_interventions
from app.schemas.intervention import InterventionRequest, InterventionType, ScenarioComparisonRequest

@pytest.fixture(scope="module")
def db_session():
    init_db()
    db = SessionLocal()
    yield db
    db.close()

def test_buffer_stock_release_simulation(db_session):
    req = InterventionRequest(
        scenario_name="Test Buffer Release",
        intervention_type=InterventionType.BUFFER_STOCK_RELEASE,
        commodity="Onion",
        origin_market_id="Lasalgaon",
        target_market_ids=["Mumbai", "Delhi"],
        quantity_quintals=10000.0,
        duration_days=14
    )
    res = run_intervention_simulation(db_session, req)

    assert res.scenario_id is not None
    assert res.commodity == "Onion"
    assert res.projected_price_median > 0
    assert res.projected_price_low <= res.projected_price_median
    assert res.projected_price_high >= res.projected_price_median
    assert res.confidence_score >= 60.0
    assert "modal_price" in res.baseline_observed_values
    assert res.baseline_observed_values["modal_price"].status == "observed"
    assert res.projected_farmer_realization.status == "simulated"

def test_arrival_diversion_simulation(db_session):
    req = InterventionRequest(
        scenario_name="Test Arrival Diversion",
        intervention_type=InterventionType.ARRIVAL_DIVERSION,
        commodity="Tomato",
        origin_market_id="Kolar",
        target_market_ids=["Chennai", "Bengaluru"],
        quantity_quintals=5000.0,
        duration_days=7
    )
    res = run_intervention_simulation(db_session, req)
    assert res.commodity == "Tomato"
    assert len(res.projected_market_results) >= 2

def test_intervention_comparison_ranking(db_session):
    req = ScenarioComparisonRequest(
        commodity="Onion",
        market_ids=["Lasalgaon", "Mumbai"],
        scenarios=[
            InterventionRequest(
                scenario_name="Option A: Buffer Release",
                intervention_type=InterventionType.BUFFER_STOCK_RELEASE,
                commodity="Onion",
                quantity_quintals=10000.0,
                duration_days=14
            ),
            InterventionRequest(
                scenario_name="Option B: Route Subsidy",
                intervention_type=InterventionType.TRANSPORT_ROUTE_OPTIMIZATION,
                commodity="Onion",
                quantity_quintals=5000.0,
                duration_days=10
            )
        ]
    )
    res = compare_and_rank_interventions(db_session, req)
    assert res.total_scenarios_compared == 2
    assert len(res.ranked_interventions) == 2
    assert res.ranked_interventions[0].rank == 1
    assert res.ranked_interventions[0].intervention_score >= res.ranked_interventions[1].intervention_score
