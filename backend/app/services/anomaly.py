import json
import numpy as np
import pandas as pd
from typing import Dict, List
from sqlalchemy.orm import Session
from sklearn.ensemble import IsolationForest
from app.database import MandiRecord, AnomalyLog
from app.services.scoring import calculate_reasonability_score
from app.config import settings

def run_anomaly_detection_pipeline(db: Session) -> List[Dict]:
    """
    Runs the Isolation Forest ML pipeline combined with FPRI scoring across all mandis and commodities.
    Flags anomalies, classifies root cause guesses ("possible hoarding pattern", "likely weather shock", "elevated spread"),
    and persists flagged anomalies to AnomalyLog.
    """
    flagged_anomalies = []

    # Get latest records across all launch mandis and commodities
    for market_info in settings.MARKETS:
        market_name = market_info["market"]
        state_name = market_info["state"]

        for commodity in settings.COMMODITIES:
            records = db.query(MandiRecord).filter(
                MandiRecord.commodity == commodity,
                MandiRecord.market == market_name
            ).order_by(MandiRecord.arrival_date.desc()).limit(30).all()

            if len(records) < 7:
                continue

            df = pd.DataFrame([{
                "date": r.arrival_date,
                "price": r.modal_price,
                "arrival": r.arrival_volume_tonne
            } for r in reversed(records)])

            # Feature Engineering: Price 7d % change, Arrival 7d % change, Residuals
            df["price_pct"] = df["price"].pct_change().fillna(0)
            df["arrival_pct"] = df["arrival"].pct_change().fillna(0)
            df["price_arrival_divergence"] = df["price_pct"] - df["arrival_pct"]

            # Isolation Forest anomaly scoring
            features = df[["price_pct", "arrival_pct", "price_arrival_divergence"]].values
            model = IsolationForest(contamination=0.15, random_state=42)
            df["anomaly_raw"] = model.fit_predict(features) # -1 for anomaly, 1 for normal

            # Get latest date record
            latest_row = df.iloc[-1]
            date_str = latest_row["date"]
            actual_price = latest_row["price"]
            arrival_vol = latest_row["arrival"]

            # Compute composite FPRI score
            fpri = calculate_reasonability_score(db, commodity, market_name, date_str)
            score = fpri.get("reasonability_score", 100.0)

            # Anomaly Confidence Calculation
            divergence = latest_row["price_arrival_divergence"]
            is_anomalous = (latest_row["anomaly_raw"] == -1) or (score < 75.0)

            if is_anomalous:
                confidence = min(99.0, max(60.0, round((100.0 - score) * 1.1 + abs(divergence) * 15, 1)))

                # Determine Factor Breakdown & Classification
                factors = []
                classification = "normal"

                if latest_row["price_pct"] > 0.05 and latest_row["arrival_pct"] <= 0.0:
                    classification = "possible hoarding pattern"
                    factors.append(f"Price surged {round(latest_row['price_pct']*100, 1)}% while arrival volume dropped {round(abs(latest_row['arrival_pct'])*100, 1)}%")
                    factors.append(f"Classic supply contraction signature detected at {market_name} mandi")
                elif fpri["components"]["s_cross_market"] < 70.0:
                    classification = "elevated spatial spread"
                    factors.append(f"Price in {market_name} exceeds supply hub origin by over {round(100 - fpri['components']['s_cross_market'], 1)}%")
                    factors.append("Spatial transport arbitrage markup flagged")
                else:
                    classification = "likely unseasonal weather impact"
                    factors.append("Unseasonal precipitation or crop damage in hinterland")
                    factors.append(f"Wholesale price ratio to floor is {round(actual_price / fpri['msp_floor_rs_quintal'], 2)}x")

                anomaly_dict = {
                    "commodity": commodity,
                    "market": market_name,
                    "state": state_name,
                    "date": date_str,
                    "modal_price": actual_price,
                    "retail_est_per_kg": round((actual_price / 100.0) * 1.25, 2),
                    "arrival_volume_tonne": arrival_vol,
                    "reasonability_score": score,
                    "confidence": confidence,
                    "classification": classification,
                    "factors": factors
                }
                flagged_anomalies.append(anomaly_dict)

                # Persist or update AnomalyLog
                existing = db.query(AnomalyLog).filter(
                    AnomalyLog.commodity == commodity,
                    AnomalyLog.market == market_name,
                    AnomalyLog.date == date_str
                ).first()

                if not existing:
                    log = AnomalyLog(
                        commodity=commodity,
                        market=market_name,
                        state=state_name,
                        date=date_str,
                        actual_modal_price=actual_price,
                        expected_modal_price=actual_price * (score / 100.0),
                        arrival_volume_tonne=arrival_vol,
                        reasonability_score=score,
                        anomaly_confidence=confidence,
                        classification_label=classification,
                        top_factors=json.dumps(factors)
                    )
                    db.add(log)
    
    db.commit()
    # Sort anomalies by confidence descending
    flagged_anomalies.sort(key=lambda x: x["confidence"], reverse=True)
    return flagged_anomalies
