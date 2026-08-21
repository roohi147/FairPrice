import math
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from app.database import MandiRecord
from app.config import settings

def calculate_reasonability_score(
    db: Session,
    commodity: str,
    market: str,
    target_date: Optional[str] = None
) -> Dict:
    """
    Computes the FairPrice Reasonability Index™ (0-100) based on the published 4-factor whitepaper formula:
    R = 0.35 * S_seasonal + 0.25 * S_msp + 0.20 * S_cross_market + 0.20 * S_arrival_correlation
    """
    # Fetch current record
    query = db.query(MandiRecord).filter(
        MandiRecord.commodity == commodity,
        MandiRecord.market == market
    )
    if target_date:
        query = query.filter(MandiRecord.arrival_date == target_date)
    
    current_record = query.order_by(MandiRecord.arrival_date.desc()).first()

    if not current_record:
        return {
            "error": "No price record found for given commodity and market.",
            "reasonability_score": 50.0,
            "status": "DATA_UNAVAILABLE"
        }

    actual_price = current_record.modal_price
    arrival_vol = current_record.arrival_volume_tonne
    date_str = current_record.arrival_date

    # Fetch 30-day historical window for baseline computation
    history = db.query(MandiRecord).filter(
        MandiRecord.commodity == commodity,
        MandiRecord.market == market,
        MandiRecord.arrival_date <= date_str
    ).order_by(MandiRecord.arrival_date.desc()).limit(30).all()

    # 1. Seasonal Baseline Deviation (S_seasonal)
    prices = [h.modal_price for h in history]
    avg_price_30d = sum(prices) / len(prices) if prices else actual_price
    std_price_30d = math.sqrt(sum((p - avg_price_30d) ** 2 for p in prices) / len(prices)) if len(prices) > 1 else 100.0
    
    dev_seasonal = (actual_price - avg_price_30d) / max(1.0, std_price_30d)
    s_seasonal = max(0.0, min(100.0, 100.0 * math.exp(-max(0.0, dev_seasonal) ** 2 / 2.0)))

    # 2. MSP Adjusted Floor (S_msp)
    msp = settings.MSP_BASELINES.get(commodity, 2000.0)
    floor_price = msp * 1.15 # MSP + 15% estimated transit/freight cost
    ratio = actual_price / max(1.0, floor_price)
    
    if 1.0 <= ratio <= 1.4:
        s_msp = 100.0
    elif ratio > 1.4:
        s_msp = max(0.0, 100.0 - 150.0 * (ratio - 1.4))
    else:
        s_msp = max(0.0, 100.0 * ratio)

    # 3. Cross-Market Spread Index (S_cross_market)
    # Find comparable origin market (e.g. Lasalgaon for Onion, Kolar for Tomato, Agra for Potato)
    origin_market_map = {
        "Onion": "Lasalgaon",
        "Tomato": "Kolar",
        "Potato": "Agra",
        "Tur/Arhar Dal": "Indore",
        "Mustard Oil": "Indore"
    }
    origin_market_name = origin_market_map.get(commodity, "Lasalgaon")
    
    origin_record = db.query(MandiRecord).filter(
        MandiRecord.commodity == commodity,
        MandiRecord.market == origin_market_name,
        MandiRecord.arrival_date == date_str
    ).first()

    if origin_record and market != origin_market_name:
        origin_price = origin_record.modal_price
        # Expected max retail spread is 30% over origin hub price
        spread_ratio = (actual_price - origin_price) / max(1.0, origin_price)
        if spread_ratio <= 0.30:
            s_cross_market = 100.0
        else:
            s_cross_market = max(0.0, 100.0 - 200.0 * (spread_ratio - 0.30))
    else:
        s_cross_market = 95.0

    # 4. Arrival Volume Correlation / Hoarding Signature (S_arrival_correlation)
    if len(history) >= 7:
        past_7d = history[:7]
        p_change = (actual_price - past_7d[-1].modal_price) / max(1.0, past_7d[-1].modal_price)
        v_change = (arrival_vol - past_7d[-1].arrival_volume_tonne) / max(1.0, past_7d[-1].arrival_volume_tonne)
        
        # Hoarding signature: Price rising (p_change > 0) while arrival falling or flat (v_change <= 0)
        if p_change > 0.05 and v_change <= 0.0:
            hoarding_index = p_change * (1.0 - v_change)
            s_arrival_correlation = max(0.0, 100.0 - 150.0 * hoarding_index)
        else:
            s_arrival_correlation = 95.0
    else:
        s_arrival_correlation = 90.0

    # Composite Score Formula
    composite_score = (
        0.35 * s_seasonal +
        0.25 * s_msp +
        0.20 * s_cross_market +
        0.20 * s_arrival_correlation
    )
    final_score = round(max(0.0, min(100.0, composite_score)), 1)

    # Determine status & risk level
    if final_score >= 80.0:
        status = "FAIR / EXPECTED"
        color = "emerald"
    elif final_score >= 50.0:
        status = "ELEVATED SPREAD"
        color = "amber"
    else:
        status = "SEVERE ANOMALY / HIGH RISK"
        color = "crimson"

    return {
        "commodity": commodity,
        "market": market,
        "state": current_record.state,
        "date": date_str,
        "actual_modal_price_rs_quintal": actual_price,
        "retail_estimate_rs_kg": round((actual_price / 100.0) * 1.25, 2),
        "arrival_volume_tonne": arrival_vol,
        "msp_floor_rs_quintal": floor_price,
        "reasonability_score": final_score,
        "status": status,
        "color_code": color,
        "components": {
            "s_seasonal": round(s_seasonal, 1),
            "s_msp": round(s_msp, 1),
            "s_cross_market": round(s_cross_market, 1),
            "s_arrival_correlation": round(s_arrival_correlation, 1)
        },
        "weights": {
            "w_seasonal": 0.35,
            "w_msp": 0.25,
            "w_cross_market": 0.20,
            "w_arrival_correlation": 0.20
        }
    }
