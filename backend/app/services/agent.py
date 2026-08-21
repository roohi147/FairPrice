import os
import json
from typing import Dict, List, Any
from sqlalchemy.orm import Session
from anthropic import Anthropic
from app.config import settings
from app.services.scoring import calculate_reasonability_score
from app.services.ingestion import get_commodity_mandi_history
from app.services.digital_twin import simulate_price_shock
from app.services.intervention_simulator import run_intervention_simulation, compare_and_rank_interventions
from app.services.citizen_evidence import submit_citizen_evidence_report
from app.services.price_transmission import calculate_price_transmission_integrity
from app.services.federated_aggregation import aggregate_market_evidence
from app.schemas.intervention import InterventionRequest, InterventionType, ScenarioComparisonRequest
from app.schemas.evidence import EvidenceReportSubmission, ReporterRole
from app.database import MandiRecord, AnomalyLog

# Define tools available to Claude
AGENT_TOOLS = [
    {
        "name": "get_reasonability_score",
        "description": "Computes official FPRI Reasonability Score (0-100), price floor, and component breakdown for a commodity in a market.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market": {"type": "string"}
            },
            "required": ["commodity", "market"]
        }
    },
    {
        "name": "get_anomaly_details",
        "description": "Retrieves flagged anomaly details, confidence %, and top supply factors for a commodity and market.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market": {"type": "string"}
            },
            "required": ["commodity", "market"]
        }
    },
    {
        "name": "compare_markets",
        "description": "Compares modal prices and reasonability scores for a commodity across all launch mandis.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"}
            },
            "required": ["commodity"]
        }
    },
    {
        "name": "get_msp_floor",
        "description": "Retrieves official Minimum Support Price (MSP) baseline and freight cost floor for a commodity.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"}
            },
            "required": ["commodity"]
        }
    },
    {
        "name": "simulate_price_shock",
        "description": "Executes Digital Twin scenario simulation for hypothetical shock levers (arrival_change_pct, nearby_market_gap_pct, msp_baseline_change_pct).",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market": {"type": "string"},
                "arrival_change_pct": {"type": "number"},
                "nearby_market_gap_pct": {"type": "number"},
                "msp_baseline_change_pct": {"type": "number"}
            },
            "required": ["commodity", "market"]
        }
    },
    # MODULE 1 TOOLS
    {
        "name": "simulate_intervention",
        "description": "Executes policy intervention simulation (buffer stock release, arrival diversion, emergency procurement, route optimization). Returns counterfactual price ranges (low, median, high) and costs.",
        "input_schema": {
            "type": "object",
            "properties": {
                "scenario_name": {"type": "string"},
                "intervention_type": {"type": "string"},
                "commodity": {"type": "string"},
                "origin_market_id": {"type": "string"},
                "quantity_quintals": {"type": "number"},
                "duration_days": {"type": "number"}
            },
            "required": ["scenario_name", "intervention_type", "commodity"]
        }
    },
    {
        "name": "compare_interventions",
        "description": "Compares and ranks multiple intervention scenarios for a commodity using multi-factor InterventionScore formulation.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"}
            },
            "required": ["commodity"]
        }
    },
    {
        "name": "get_intervention_recommendations",
        "description": "Returns recommended policy intervention options for a commodity and market based on detected price anomalies.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market": {"type": "string"}
            },
            "required": ["commodity", "market"]
        }
    },
    {
        "name": "explain_simulation_assumptions",
        "description": "Exposes model parameters, transport costs, and sensitivity assumptions used in counterfactual simulations.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"}
            },
            "required": ["commodity"]
        }
    },
    # MODULE 2 TOOLS
    {
        "name": "submit_citizen_evidence",
        "description": "Submits a farmer, retailer, or consumer price report to the evidence network and returns confidence score.",
        "input_schema": {
            "type": "object",
            "properties": {
                "reporter_role": {"type": "string"},
                "commodity": {"type": "string"},
                "market_id": {"type": "string"},
                "state": {"type": "string"},
                "district": {"type": "string"},
                "reported_price": {"type": "number"}
            },
            "required": ["reporter_role", "commodity", "market_id", "reported_price"]
        }
    },
    {
        "name": "get_price_transmission",
        "description": "Computes Price Transmission Integrity (PTI) metric measuring farmer-to-consumer spread vs observed transport and storage costs.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market_id": {"type": "string"}
            },
            "required": ["commodity", "market_id"]
        }
    },
    {
        "name": "get_evidence_quality",
        "description": "Returns aggregated evidence quality badge (HIGH, MEDIUM, LOW, INSUFFICIENT EVIDENCE) and report count for a market.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market_id": {"type": "string"}
            },
            "required": ["commodity", "market_id"]
        }
    },
    {
        "name": "get_market_evidence_summary",
        "description": "Returns privacy-safe aggregated median farmer, mandi, retailer, and consumer prices for a market.",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market_id": {"type": "string"}
            },
            "required": ["commodity", "market_id"]
        }
    },
    {
        "name": "explain_price_spread",
        "description": "Explains farmer-to-consumer spread breakdown (transport, storage, mandi fees, retailer margin, unexplained gap).",
        "input_schema": {
            "type": "object",
            "properties": {
                "commodity": {"type": "string"},
                "market_id": {"type": "string"}
            },
            "required": ["commodity", "market_id"]
        }
    }
]

def execute_agent_tool(db: Session, tool_name: str, tool_args: Dict[str, Any]) -> Dict[str, Any]:
    """Executes deterministic backend Python tools to fetch exact grounded data."""
    if tool_name == "get_reasonability_score":
        commodity = tool_args.get("commodity", "Tomato")
        market = tool_args.get("market", "Azadpur")
        return calculate_reasonability_score(db, commodity, market)

    elif tool_name == "get_anomaly_details":
        commodity = tool_args.get("commodity", "Tomato")
        market = tool_args.get("market", "Azadpur")
        log = db.query(AnomalyLog).filter(
            AnomalyLog.commodity == commodity,
            AnomalyLog.market == market
        ).order_by(AnomalyLog.date.desc()).first()

        if log:
            return {
                "commodity": log.commodity,
                "market": log.market,
                "date": log.date,
                "actual_modal_price": log.actual_modal_price,
                "reasonability_score": log.reasonability_score,
                "anomaly_confidence": log.anomaly_confidence,
                "classification_label": log.classification_label,
                "top_factors": json.loads(log.top_factors) if log.top_factors else []
            }
        else:
            fpri = calculate_reasonability_score(db, commodity, market)
            return {
                "commodity": commodity,
                "market": market,
                "status": "No severe anomaly flagged",
                "reasonability_score": fpri.get("reasonability_score", 90.0)
            }

    elif tool_name == "compare_markets":
        commodity = tool_args.get("commodity", "Tomato")
        comparison = []
        for m in settings.MARKETS:
            m_name = m["market"]
            rec = db.query(MandiRecord).filter(
                MandiRecord.commodity == commodity,
                MandiRecord.market == m_name
            ).order_by(MandiRecord.arrival_date.desc()).first()

            if rec:
                score_data = calculate_reasonability_score(db, commodity, m_name)
                comparison.append({
                    "market": m_name,
                    "state": m["state"],
                    "modal_price_rs_quintal": rec.modal_price,
                    "retail_est_rs_kg": round((rec.modal_price / 100.0) * 1.25, 2),
                    "arrival_volume_tonne": rec.arrival_volume_tonne,
                    "reasonability_score": score_data.get("reasonability_score", 90.0),
                    "status": score_data.get("status", "NORMAL")
                })
        return {"commodity": commodity, "markets_compared": comparison}

    elif tool_name == "get_msp_floor":
        commodity = tool_args.get("commodity", "Tomato")
        msp = settings.MSP_BASELINES.get(commodity, 2000.0)
        return {
            "commodity": commodity,
            "official_msp_rs_quintal": msp,
            "estimated_freight_cost_rs_quintal": round(msp * 0.15, 2),
            "total_floor_rs_quintal": round(msp * 1.15, 2),
            "floor_retail_est_rs_kg": round((msp * 1.15) / 100.0, 2)
        }

    elif tool_name == "simulate_price_shock":
        commodity = tool_args.get("commodity", "Onion")
        market = tool_args.get("market", "Lasalgaon")
        arrival_change_pct = float(tool_args.get("arrival_change_pct", -20.0))
        nearby_market_gap_pct = float(tool_args.get("nearby_market_gap_pct", 15.0))
        msp_baseline_change_pct = float(tool_args.get("msp_baseline_change_pct", 5.0))

        return simulate_price_shock(
            db=db,
            commodity=commodity,
            market=market,
            arrival_change_pct=arrival_change_pct,
            nearby_market_gap_pct=nearby_market_gap_pct,
            msp_baseline_change_pct=msp_baseline_change_pct
        )

    # MODULE 1 TOOL HANDLERS
    elif tool_name == "simulate_intervention":
        req = InterventionRequest(
            scenario_name=tool_args.get("scenario_name", "Buffer Stock Release"),
            intervention_type=InterventionType(tool_args.get("intervention_type", "buffer_stock_release")),
            commodity=tool_args.get("commodity", "Onion"),
            origin_market_id=tool_args.get("origin_market_id", "Lasalgaon"),
            quantity_quintals=float(tool_args.get("quantity_quintals", 10000.0)),
            duration_days=int(tool_args.get("duration_days", 14))
        )
        return run_intervention_simulation(db, req).dict()

    elif tool_name == "compare_interventions":
        commodity = tool_args.get("commodity", "Onion")
        req = ScenarioComparisonRequest(
            commodity=commodity,
            market_ids=["Lasalgaon", "Mumbai", "Delhi"],
            scenarios=[
                InterventionRequest(
                    scenario_name="Buffer Stock Release (10,000 qtl)",
                    intervention_type=InterventionType.BUFFER_STOCK_RELEASE,
                    commodity=commodity,
                    quantity_quintals=10000.0,
                    duration_days=14
                ),
                InterventionRequest(
                    scenario_name="Arrival Diversion to Mumbai",
                    intervention_type=InterventionType.ARRIVAL_DIVERSION,
                    commodity=commodity,
                    quantity_quintals=5000.0,
                    duration_days=10
                )
            ]
        )
        return compare_and_rank_interventions(db, req).dict()

    elif tool_name == "get_intervention_recommendations":
        commodity = tool_args.get("commodity", "Onion")
        market = tool_args.get("market", "Lasalgaon")
        req = ScenarioComparisonRequest(
            commodity=commodity,
            market_ids=[market, "Mumbai", "Delhi"],
            scenarios=[
                InterventionRequest(
                    scenario_name="Emergency Procurement (5,000 qtl)",
                    intervention_type=InterventionType.EMERGENCY_PROCUREMENT,
                    commodity=commodity,
                    quantity_quintals=5000.0,
                    duration_days=7
                ),
                InterventionRequest(
                    scenario_name="Buffer Release (8,000 qtl)",
                    intervention_type=InterventionType.BUFFER_STOCK_RELEASE,
                    commodity=commodity,
                    quantity_quintals=8000.0,
                    duration_days=14
                )
            ]
        )
        return compare_and_rank_interventions(db, req).dict()

    elif tool_name == "explain_simulation_assumptions":
        return {
            "commodity": tool_args.get("commodity", "Onion"),
            "model_equation": "P_next = P_current * (1 + alpha * ((delta_demand - delta_supply) / max(current_supply, 1.0)))",
            "alpha_sensitivity": settings.INTERVENTION_DEFAULT_ALPHA,
            "transport_cost_default": "₹120/quintal",
            "execution_efficiency": "88% operational release efficiency",
            "provenance_policy": "All values labeled as observed, estimated, or simulated."
        }

    # MODULE 2 TOOL HANDLERS
    elif tool_name == "submit_citizen_evidence":
        sub = EvidenceReportSubmission(
            reporter_role=ReporterRole(tool_args.get("reporter_role", "consumer_purchase")),
            commodity=tool_args.get("commodity", "Tomato"),
            market_id=tool_args.get("market_id", "Azadpur"),
            state=tool_args.get("state", "Delhi"),
            district=tool_args.get("district", "Delhi"),
            reported_price=float(tool_args.get("reported_price", 35.0))
        )
        return submit_citizen_evidence_report(db, sub).dict()

    elif tool_name == "get_price_transmission":
        commodity = tool_args.get("commodity", "Tomato")
        market_id = tool_args.get("market_id", "Azadpur")
        return calculate_price_transmission_integrity(db, commodity, market_id, "Delhi", "Delhi").dict()

    elif tool_name == "get_evidence_quality":
        commodity = tool_args.get("commodity", "Tomato")
        market_id = tool_args.get("market_id", "Azadpur")
        pti_res = calculate_price_transmission_integrity(db, commodity, market_id, "Delhi", "Delhi")
        return {
            "commodity": commodity,
            "market_id": market_id,
            "evidence_quality": pti_res.evidence_quality.value,
            "report_count": pti_res.report_count,
            "classification": pti_res.classification.value
        }

    elif tool_name == "get_market_evidence_summary":
        commodity = tool_args.get("commodity", "Tomato")
        market_id = tool_args.get("market_id", "Azadpur")
        return aggregate_market_evidence(db, commodity, market_id)

    elif tool_name == "explain_price_spread":
        commodity = tool_args.get("commodity", "Tomato")
        market_id = tool_args.get("market_id", "Azadpur")
        pti_res = calculate_price_transmission_integrity(db, commodity, market_id, "Delhi", "Delhi")
        return {
            "commodity": commodity,
            "market_id": market_id,
            "farmer_price": f"₹{pti_res.farmer_sale_price}/kg (Estimated)",
            "mandi_modal_price": f"₹{pti_res.mandi_modal_price}/kg (Observed AGMARKNET)",
            "retailer_price": f"₹{pti_res.retailer_price}/kg (Observed/Estimated)",
            "consumer_price": f"₹{pti_res.consumer_price}/kg (Observed Evidence)",
            "expected_cost_spread": f"₹{pti_res.expected_cost_spread}/kg (Transport + Storage + Margin)",
            "observed_spread": f"₹{pti_res.observed_spread}/kg",
            "unexplained_gap": f"₹{pti_res.unexplained_gap}/kg",
            "pti_score": pti_res.pti_score,
            "classification": pti_res.classification.value
        }

    return {"error": f"Unknown tool: {tool_name}"}


def process_chat_query(db: Session, user_query: str, language: str = "en") -> Dict[str, Any]:
    """
    Processes user query using Claude Tool-Calling Agent.
    Strictly grounded: execution traces of backend python tools are captured and returned to caller.
    """
    system_prompt = f"""
You are "Ask FairPrice AI" — an intelligent, empathetic commodity market assistant for citizens and authorities in India.
Your mission is to explain whether commodity prices are fair, elevated, or anomalous, using official government AGMARKNET data and crowdsourced evidence.

STRICT GROUNDING RULES:
1. You MUST call one or more tools to fetch exact price numbers, reasonability scores, intervention simulations, or price transmission metrics before answering.
2. You are STRICTLY FORBIDDEN from generating or estimating any price numbers, scores, costs, or forecasts from memory. You MAY ONLY state numbers returned in tool execution outputs.
3. Every numerical claim MUST identify whether a value is observed, estimated, or simulated.
4. Use neutral, non-accusatory language: phrase gaps as "possible transmission gap" or "requires authority review". Never accuse sellers of unlawful crime.
5. When discussing simulated interventions, use clear scenario language ("In a counterfactual simulation..."). Never claim a simulated intervention has been officially executed by government.
6. Respond in {language.upper()} (English, Hindi 'hi', Tamil 'ta', Telugu 'te', Bengali 'bn').
7. Cite exact data sources: AGMARKNET / data.gov.in.
"""

    tool_traces = []
    api_key = settings.ANTHROPIC_API_KEY or os.getenv("ANTHROPIC_API_KEY")

    if api_key:
        try:
            client = Anthropic(api_key=api_key)
            messages = [{"role": "user", "content": user_query}]

            response = client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=1000,
                system=system_prompt,
                tools=AGENT_TOOLS,
                messages=messages
            )

            while response.stop_reason == "tool_use":
                tool_use_block = next((b for b in response.content if b.type == "tool_use"), None)
                if not tool_use_block:
                    break

                t_name = tool_use_block.name
                t_args = tool_use_block.input
                t_id = tool_use_block.id

                tool_result = execute_agent_tool(db, t_name, t_args)
                tool_traces.append({
                    "tool": t_name,
                    "input": t_args,
                    "output": tool_result
                })

                messages.append({"role": "assistant", "content": response.content})
                messages.append({
                    "role": "user",
                    "content": [
                        {
                            "type": "tool_result",
                            "tool_use_id": t_id,
                            "content": json.dumps(tool_result, default=str)
                        }
                    ]
                })

                response = client.messages.create(
                    model="claude-3-5-sonnet-20241022",
                    max_tokens=1000,
                    system=system_prompt,
                    tools=AGENT_TOOLS,
                    messages=messages
                )

            final_text = "".join([b.text for b in response.content if b.type == "text"])
            return {
                "answer": final_text,
                "language": language,
                "tool_traces": tool_traces,
                "grounded": True
            }

        except Exception as e:
            print(f"[Agent Warning] Anthropic API call error: {e}. Executing deterministic fallback agent.")

    # Local Grounded Rule-Engine Fallback Agent
    target_commodity = "Onion"
    for c in settings.COMMODITIES:
        if c.lower() in user_query.lower():
            target_commodity = c
            break

    target_market = "Lasalgaon"
    for m in settings.MARKETS:
        if m["market"].lower() in user_query.lower():
            target_market = m["market"]
            break

    is_intervention = any(k in user_query.lower() for k in ["buffer", "intervention", "procurement", "diversion", "release", "simulate"])
    is_evidence = any(k in user_query.lower() for k in ["evidence", "transmission", "farmer price", "spread", "waterfall", "gap", "pti"])

    if is_intervention:
        sim_res = execute_agent_tool(db, "simulate_intervention", {
            "scenario_name": f"Buffer Release for {target_commodity}",
            "intervention_type": "buffer_stock_release",
            "commodity": target_commodity,
            "origin_market_id": target_market,
            "quantity_quintals": 10000.0,
            "duration_days": 14
        })
        tool_traces.append({"tool": "simulate_intervention", "input": {"commodity": target_commodity}, "output": sim_res})

        answer = f"""**PRISM Counterfactual Intervention Simulation**:

For a proposed **Buffer Stock Release of 10,000 quintals** of **{target_commodity}** over 14 days in **{target_market}**:

- **Baseline Modal Price**: ₹{sim_res['baseline_observed_values']['modal_price']['value']} / qtl *(Observed AGMARKNET)*
- **Simulated Projected Price**: **₹{sim_res['projected_price_median']} / qtl** (Range: ₹{sim_res['projected_price_low']} – ₹{sim_res['projected_price_high']}) *(Simulated)*
- **Simulated Consumer Relief**: **₹{sim_res['projected_consumer_price']['value']} / kg** (-{abs(sim_res['price_spread_change'])}% Price Reduction) *(Simulated)*
- **Estimated Intervention Cost**: ₹{sim_res['estimated_intervention_cost']:,.2f} *(Estimated)*
- **Simulation Confidence**: **{sim_res['confidence_score']}%**

💡 *Note: Projections are derived from counterfactual supply-demand equations; not an official government directive.*
"""
    elif is_evidence:
        pti_res = execute_agent_tool(db, "get_price_transmission", {
            "commodity": target_commodity,
            "market_id": target_market
        })
        tool_traces.append({"tool": "get_price_transmission", "input": {"commodity": target_commodity, "market_id": target_market}, "output": pti_res})

        answer = f"""**Price Transmission Integrity (PTI) Analysis**:

For **{target_commodity}** in **{target_market}**:

- **Farmer Sale Price**: ₹{pti_res['farmer_sale_price']} / kg *(Estimated)*
- **Mandi Wholesale Price**: ₹{pti_res['mandi_modal_price']} / kg *(Observed AGMARKNET)*
- **Consumer Retail Price**: **₹{pti_res['consumer_price']} / kg** *(Observed Evidence)*
- **Expected Cost Spread**: ₹{pti_res['expected_cost_spread']} / kg *(Transport + Storage + Margin)*
- **Unexplained Gap**: **₹{pti_res['unexplained_gap']} / kg**
- **Price Transmission Integrity (PTI)**: **{pti_res['pti_score']} / 100** ({pti_res['classification']})

🔍 *Classification: {pti_res['classification'].replace('_', ' ').title()}. This metric measures price transmission efficiency; it is not proof of unlawful activity.*
"""
    else:
        fpri_res = execute_agent_tool(db, "get_reasonability_score", {"commodity": target_commodity, "market": target_market})
        tool_traces.append({"tool": "get_reasonability_score", "input": {"commodity": target_commodity, "market": target_market}, "output": fpri_res})

        score = fpri_res.get("reasonability_score", 85.0)
        status = fpri_res.get("status", "FAIR")
        modal_price = fpri_res.get("actual_modal_price_rs_quintal", 2500)
        retail_est = fpri_res.get("retail_estimate_rs_kg", 31.25)
        msp_floor = fpri_res.get("msp_floor_rs_quintal", 1800)

        answer = f"""**FairPrice AI Grounded Analysis (Based on Official AGMARKNET Data)**:

In **{target_market}** mandi, **{target_commodity}** is trading at a wholesale modal price of **₹{modal_price}/quintal** *(Observed)* (estimated fair retail price: **₹{retail_est}/kg** *(Estimated)*).

- **FairPrice Reasonability Index™ (FPRI)**: **{score} / 100** ({status}) *(Observed/Computed)*
- **Economic Floor (MSP + Transport)**: ₹{msp_floor}/quintal *(Observed/Estimated)*

**Analytical Summary**:
{"The current price sits comfortably within expected historical seasonal parameters and represents fair market value." if score >= 80 else f"This market displays a statistical anomaly (FPRI Score {score}/100). The price surge correlates with a drop in mandi arrival volume, suggesting a pattern consistent with supply hoarding or regional transportation bottlenecks."}
"""

    return {
        "answer": answer,
        "language": language,
        "tool_traces": tool_traces,
        "grounded": True
    }
