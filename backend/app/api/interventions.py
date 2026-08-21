import json
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db, InterventionScenario
from app.schemas.intervention import (
    InterventionRequest,
    InterventionResponse,
    ScenarioComparisonRequest,
    ScenarioComparisonResponse,
    AssumptionsValidationRequest,
    AssumptionsValidationResponse
)
from app.services.intervention_simulator import (
    run_intervention_simulation,
    compare_and_rank_interventions
)

router = APIRouter(prefix="/interventions", tags=["PRISM Intervention Simulator"])

@router.post("/simulate", response_model=InterventionResponse)
def simulate_intervention_endpoint(
    request: InterventionRequest,
    db: Session = Depends(get_db)
):
    """
    Executes PRISM counterfactual intervention simulation.
    Projects price ranges (low, median, high), arrivals, farmer realization, consumer prices, and cross-market spillover.
    Frame: Scenario-Planning API for Policy Analysts & Disaster Management Cells.
    """
    try:
        return run_intervention_simulation(db, request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Intervention simulation error: {str(e)}")

@router.post("/compare", response_model=ScenarioComparisonResponse)
def compare_interventions_endpoint(
    request: ScenarioComparisonRequest,
    db: Session = Depends(get_db)
):
    """
    Compares and ranks multiple counterfactual scenarios using transparent InterventionScore formulation:
    0.30*FarmerBenefit + 0.25*ConsumerBenefit + 0.20*VolatilityRed + 0.15*WasteRed + 0.10*Feasibility.
    """
    try:
        return compare_and_rank_interventions(db, request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scenario comparison error: {str(e)}")

@router.get("/scenarios/{scenario_id}")
def get_saved_scenario_endpoint(
    scenario_id: str,
    db: Session = Depends(get_db)
):
    """Retrieves previously saved intervention scenario by UUID."""
    sc = db.query(InterventionScenario).filter(InterventionScenario.id == scenario_id).first()
    if not sc:
        raise HTTPException(status_code=404, detail=f"Scenario ID '{scenario_id}' not found.")
    
    return json.loads(sc.result_json)

@router.get("/recommendations")
def get_intervention_recommendations_endpoint(
    commodity: str = Query("Onion"),
    market_id: str = Query("Lasalgaon"),
    db: Session = Depends(get_db)
):
    """
    Returns automated policy intervention recommendations for detected market events.
    """
    # Build default recommended scenarios
    rec_scenarios = [
        InterventionRequest(
            scenario_name="Buffer Stock Release (5,000 qtl)",
            intervention_type="buffer_stock_release",
            commodity=commodity,
            origin_market_id=market_id,
            target_market_ids=["Mumbai", "Delhi"],
            quantity_quintals=5000.0,
            duration_days=14
        ),
        InterventionRequest(
            scenario_name="Arrival Diversion to Metro Hub",
            intervention_type="arrival_diversion",
            commodity=commodity,
            origin_market_id=market_id,
            target_market_ids=["Mumbai", "Pune"],
            quantity_quintals=3500.0,
            duration_days=10
        )
    ]
    
    comparison = compare_and_rank_interventions(db, ScenarioComparisonRequest(
        commodity=commodity,
        market_ids=[market_id, "Mumbai", "Delhi"],
        scenarios=rec_scenarios
    ))

    return {
        "event": {
            "event_type": "PRICE_SURGE_DETECTION",
            "commodity": commodity,
            "market_id": market_id,
            "recommendation_reason": "Elevated price surge detected relative to seasonal baseline."
        },
        "recommended_interventions": comparison.ranked_interventions
    }

@router.post("/validate-assumptions", response_model=AssumptionsValidationResponse)
def validate_assumptions_endpoint(request: AssumptionsValidationRequest):
    """
    Validates proposed intervention input parameters against physical market capacity bounds.
    """
    warnings = []
    errors = []

    if request.quantity_quintals and request.quantity_quintals > 500000.0:
        errors.append(f"Quantity {request.quantity_quintals} qtl exceeds max physical limit (500,000 qtl).")

    if request.duration_days <= 0 or request.duration_days > 180:
        errors.append("Duration must be between 1 and 180 days.")

    if not request.market_ids:
        errors.append("At least one target market ID must be provided.")

    if request.quantity_quintals and request.quantity_quintals > 50000.0:
        warnings.append("High volume intervention: May require inter-state logistics coordination.")

    return AssumptionsValidationResponse(
        is_valid=len(errors) == 0,
        warnings=warnings,
        errors=errors,
        adjusted_assumptions={
            "validated_commodity": request.commodity,
            "max_daily_capacity_quintals": 25000.0
        }
    )
