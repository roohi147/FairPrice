import os
import io
import json
from datetime import datetime
from typing import Optional, List, Dict
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.config import settings
from app.database import init_db, get_db, MandiRecord, AnomalyLog, CitizenReport, MarketElasticityCoefficient
from app.services.ingestion import fetch_live_agmarknet_data, get_commodity_mandi_history
from app.services.scoring import calculate_reasonability_score
from app.services.anomaly import run_anomaly_detection_pipeline
from app.services.agent import process_chat_query
from app.services.digital_twin import simulate_price_shock, compute_and_store_elasticities

from app.api.interventions import router as interventions_router
from app.api.evidence import router as evidence_router

# Initialize DB on startup
init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Centralized Automated System for Price Estimation & Reasonability (PRISM) — Official AGMARKNET Data API"
)

# CORS setup for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Module Routers
app.include_router(interventions_router, prefix=settings.API_V1_STR)
app.include_router(evidence_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "ONLINE",
        "documentation": "/docs",
        "official_data_source": "AGMARKNET / data.gov.in"
    }

@app.get(f"{settings.API_V1_STR}/categories")
def get_categories():
    """Returns the 4 commodity categories with 10 items each (40 total)."""
    return {
        "categories": settings.COMMODITY_CATEGORIES,
        "commodities": settings.COMMODITIES
    }

@app.get(f"{settings.API_V1_STR}/health")
def health_check(db: Session = Depends(get_db)):
    total_records = db.query(MandiRecord).count()
    latest_record = db.query(MandiRecord).order_by(MandiRecord.arrival_date.desc()).first()
    return {
        "status": "HEALTHY",
        "database_records": total_records,
        "latest_data_date": latest_record.arrival_date if latest_record else None,
        "commodities": settings.COMMODITIES,
        "launch_mandis": [m["market"] for m in settings.MARKETS]
    }

@app.get(f"{settings.API_V1_STR}/reasonability-score")
def get_reasonability_score(
    commodity: str = Query("Tomato", description="Commodity name"),
    market: str = Query("Azadpur", description="Mandi name"),
    date: Optional[str] = Query(None, description="Date YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
    """
    Public API endpoint returning the FairPrice Reasonability Index™ (0-100)
    Ready for integration into e-NAM or state government consumer affairs portals.
    """
    return calculate_reasonability_score(db, commodity, market, date)

@app.get(f"{settings.API_V1_STR}/history")
def get_history(
    commodity: str = Query("Tomato"),
    market: str = Query("Azadpur"),
    days: int = Query(30, ge=7, le=365),
    db: Session = Depends(get_db)
):
    """Retrieves daily time-series price and arrival volume history."""
    return get_commodity_mandi_history(db, commodity, market, days)

@app.get(f"{settings.API_V1_STR}/anomalies")
def get_anomalies(db: Session = Depends(get_db)):
    """Runs anomaly detection pipeline and returns ranked live feed of flagged markets."""
    return run_anomaly_detection_pipeline(db)

@app.get(f"{settings.API_V1_STR}/compare")
def compare_markets_endpoint(
    commodity: str = Query("Tomato"),
    db: Session = Depends(get_db)
):
    """Compares price, retail estimate, arrival volume, and FPRI score across all launch mandis."""
    results = []
    for m in settings.MARKETS:
        m_name = m["market"]
        rec = db.query(MandiRecord).filter(
            MandiRecord.commodity == commodity,
            MandiRecord.market == m_name
        ).order_by(MandiRecord.arrival_date.desc()).first()

        if rec:
            fpri = calculate_reasonability_score(db, commodity, m_name)
            results.append({
                "market": m_name,
                "district": m["district"],
                "state": m["state"],
                "role": m["role"],
                "modal_price_rs_quintal": rec.modal_price,
                "retail_est_rs_kg": round((rec.modal_price / 100.0) * 1.25, 2),
                "arrival_volume_tonne": rec.arrival_volume_tonne,
                "reasonability_score": fpri.get("reasonability_score", 90.0),
                "status": fpri.get("status", "FAIR"),
                "color_code": fpri.get("color_code", "emerald")
            })

    results.sort(key=lambda x: x["reasonability_score"])
    return {
        "commodity": commodity,
        "markets": results,
        "summary": f"Cross-market spread comparison for {commodity} across {len(results)} mandis"
    }

@app.post(f"{settings.API_V1_STR}/digital-twin/simulate")
def digital_twin_simulate(
    payload: Dict,
    db: Session = Depends(get_db)
):
    """
    Price Shock Digital Twin Simulation API Endpoint.
    Accepts hypothetical shock levers (arrival_change_pct, nearby_market_gap_pct, msp_baseline_change_pct)
    and projects price shifts, FPRI score impacts, anomaly risk levels, and cross-market network propagation chain.
    Frame: Ready for State Disaster / Price Monitoring Cell Integration.
    """
    commodity = payload.get("commodity", "Onion")
    market = payload.get("market", "Lasalgaon")
    arrival_change_pct = float(payload.get("arrival_change_pct", -20.0))
    nearby_market_gap_pct = float(payload.get("nearby_market_gap_pct", 15.0))
    msp_baseline_change_pct = float(payload.get("msp_baseline_change_pct", 5.0))

    return simulate_price_shock(
        db=db,
        commodity=commodity,
        market=market,
        arrival_change_pct=arrival_change_pct,
        nearby_market_gap_pct=nearby_market_gap_pct,
        msp_baseline_change_pct=msp_baseline_change_pct
    )

@app.get(f"{settings.API_V1_STR}/digital-twin/elasticity")
def get_elasticity_coefficients(
    commodity: str = Query("Onion"),
    market: str = Query("Lasalgaon"),
    db: Session = Depends(get_db)
):
    """Returns historical empirical log-log elasticity coefficients and R^2 confidence for transparency."""
    coeffs = db.query(MarketElasticityCoefficient).filter(
        MarketElasticityCoefficient.commodity == commodity,
        MarketElasticityCoefficient.market == market
    ).all()

    if not coeffs:
        compute_and_store_elasticities(db)
        coeffs = db.query(MarketElasticityCoefficient).filter(
            MarketElasticityCoefficient.commodity == commodity,
            MarketElasticityCoefficient.market == market
        ).all()

    return {
        "commodity": commodity,
        "market": market,
        "coefficients": [{
            "type": c.coefficient_type,
            "value": c.value,
            "r_squared": c.r_squared,
            "sample_size": c.sample_size,
            "last_computed_at": c.last_computed_at.isoformat() if c.last_computed_at else None
        } for c in coeffs]
    }

@app.post(f"{settings.API_V1_STR}/digital-twin/precompute")
def precompute_elasticities_endpoint(db: Session = Depends(get_db)):
    """Triggers offline log-log regression precomputation across all 40 commodities."""
    return compute_and_store_elasticities(db)

@app.post(f"{settings.API_V1_STR}/chat")
def chat_with_agent(
    payload: Dict[str, str],
    db: Session = Depends(get_db)
):
    """Grounded multilingual chat query endpoint powered by Claude Function Calling."""
    user_query = payload.get("query", "")
    language = payload.get("language", "en")

    if not user_query:
        raise HTTPException(status_code=400, detail="Query string is required.")

    return process_chat_query(db, user_query, language)

@app.post(f"{settings.API_V1_STR}/citizen-report")
def submit_citizen_report(
    payload: Dict,
    db: Session = Depends(get_db)
):
    """Allows citizens to report actual prices paid at retail markets."""
    report = CitizenReport(
        commodity=payload.get("commodity", "Tomato"),
        market=payload.get("market", "Retail"),
        state=payload.get("state", "Delhi"),
        retail_price_per_kg=float(payload.get("retail_price_per_kg", 60.0)),
        purchase_location=payload.get("purchase_location", "Local Market"),
        notes=payload.get("notes", ""),
        submitted_at=datetime.utcnow(),
        user_submitted=True
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return {"success": True, "message": "Citizen price report recorded successfully.", "id": report.id}

@app.get(f"{settings.API_V1_STR}/citizen-reports")
def get_citizen_reports(db: Session = Depends(get_db)):
    """Lists crowdsourced citizen retail reports."""
    reports = db.query(CitizenReport).order_by(CitizenReport.submitted_at.desc()).all()
    return [{
        "id": r.id,
        "commodity": r.commodity,
        "market": r.market,
        "state": r.state,
        "retail_price_per_kg": r.retail_price_per_kg,
        "purchase_location": r.purchase_location,
        "notes": r.notes,
        "submitted_at": r.submitted_at.isoformat()
    } for r in reports]

from app.services.ingestion import fetch_live_agmarknet_data, get_commodity_mandi_history, perform_live_data_sync

@app.post(f"{settings.API_V1_STR}/ingest/sync")
def sync_live_data(db: Session = Depends(get_db)):
    """Triggers real-time live data polling and stream update from data.gov.in AGMARKNET API."""
    return perform_live_data_sync(db)

@app.get(f"{settings.API_V1_STR}/authority/report-pdf")
def generate_authority_pdf_report(
    market: str = Query("Azadpur"),
    commodity: str = Query("Tomato"),
    db: Session = Depends(get_db)
):
    """Generates a formal PDF inspection report for Enforcement Authorities."""
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib import colors

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
        story = []

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            "ReportTitle",
            parent=styles["Heading1"],
            fontSize=20,
            textColor=colors.HexColor("#065f46"),
            spaceAfter=12
        )
        subtitle_style = ParagraphStyle(
            "ReportSubtitle",
            parent=styles["Normal"],
            fontSize=11,
            textColor=colors.HexColor("#374151"),
            spaceAfter=20
        )

        fpri = calculate_reasonability_score(db, commodity, market)
        score = fpri.get("reasonability_score", 50.0)
        status = fpri.get("status", "ALERT")

        story.append(Paragraph("OFFICIAL COMMODITY PRICE INSPECTION REPORT", title_style))
        story.append(Paragraph(f"Issued by FairPrice AI (PRISM) Enforcement System | Date: {datetime.utcnow().strftime('%d %B %Y')}", subtitle_style))
        story.append(Spacer(1, 10))

        summary_data = [
            ["Target Mandi / Market", f"{market} ({fpri.get('state', 'India')})"],
            ["Commodity Inspected", commodity],
            ["Current Modal Wholesale Price", f"Rs. {fpri.get('actual_modal_price_rs_quintal', 0)} / quintal"],
            ["Estimated Fair Retail Price", f"Rs. {fpri.get('retail_estimate_rs_kg', 0)} / kg"],
            ["FairPrice Reasonability Index™", f"{score} / 100 ({status})"],
            ["Primary Data Source", "AGMARKNET / data.gov.in (Official Govt Data)"]
        ]

        t = Table(summary_data, colWidths=[200, 300])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (0,-1), colors.HexColor('#f3f4f6')),
            ('TEXTCOLOR', (0,0), (-1,-1), colors.HexColor('#1f2937')),
            ('GRID', (0,0), (-1,-1), 1, colors.HexColor('#e5e7eb')),
            ('PADDING', (0,0), (-1,-1), 8),
            ('FONTNAME', (0,0), (-1,-1), 'Helvetica-Bold')
        ]))
        story.append(t)
        story.append(Spacer(1, 20))

        story.append(Paragraph("Statistical Factor Breakdown", styles["Heading2"]))
        story.append(Paragraph("The score is derived from four weighted mathematical components:", styles["Normal"]))
        story.append(Spacer(1, 10))

        comp = fpri.get("components", {})
        comp_data = [
            ["Component Factor", "Weight", "Sub-Score (0-100)", "Assessment"],
            ["Seasonal Baseline Deviation", "35%", str(comp.get("s_seasonal", 0)), "Historical trend divergence"],
            ["MSP Adjusted Economic Floor", "25%", str(comp.get("s_msp", 0)), "Markup over farmer floor"],
            ["Cross-Market Spatial Spread", "20%", str(comp.get("s_cross_market", 0)), "Transport arbitrage vs origin hub"],
            ["Arrival Volume Correlation", "20%", str(comp.get("s_arrival_correlation", 0)), "Price-arrival divergence / Hoarding"]
        ]

        t_comp = Table(comp_data, colWidths=[180, 60, 110, 150])
        t_comp.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#065f46')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('GRID', (0,0), (-1,-1), 1, colors.HexColor('#d1d5db')),
            ('PADDING', (0,0), (-1,-1), 6)
        ]))
        story.append(t_comp)
        story.append(Spacer(1, 25))

        story.append(Paragraph("Recommended Enforcement Action:", styles["Heading3"]))
        rec_text = "Action Recommended: Initiate physical inventory inspection of local cold-storage warehouses and APMC trader registers to verify stock holding limits." if score < 60 else "Action Recommended: Routine monitoring. Market operating within normal parameters."
        story.append(Paragraph(rec_text, styles["Normal"]))

        doc.build(story)
        buffer.seek(0)
        return StreamingResponse(
            buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=FairPrice_Inspection_Report_{market}_{commodity}.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation error: {e}")
