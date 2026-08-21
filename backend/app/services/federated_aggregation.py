import numpy as np
from typing import List, Dict, Any, Optional, Protocol, runtime_checkable
from sqlalchemy.orm import Session
from app.database import EvidenceReport

@runtime_checkable
class AggregationProvider(Protocol):
    def aggregate_reports(
        self,
        reports: List[Dict[str, Any]],
        group_by: List[str]
    ) -> Dict[str, Any]:
        ...

class LocalFederatedAggregator:
    """
    Local privacy-preserving federated evidence aggregator:
    Calculates weighted medians, winsorized bounds, and enforces minimum group threshold (N >= 3)
    to protect individual reporter privacy.
    """
    def aggregate_reports(
        self,
        reports: List[Dict[str, Any]],
        group_by: List[str]
    ) -> Dict[str, Any]:
        if len(reports) < 3:
            return {
                "status": "SUPPRESSED",
                "message": "Group size under privacy threshold (N < 3 reports). Aggregation suppressed.",
                "count": len(reports),
                "weighted_median": None
            }

        prices = np.array([r["reported_price"] for r in reports])
        weights = np.array([r.get("confidence_score", 50.0) for r in reports])

        # Weighted Median Calculation
        sorter = np.argsort(prices)
        sorted_prices = prices[sorter]
        sorted_weights = weights[sorter]

        cum_weights = np.cumsum(sorted_weights)
        cutoff = np.sum(sorted_weights) / 2.0
        median_idx = np.where(cum_weights >= cutoff)[0][0]
        weighted_median = float(sorted_prices[median_idx])

        # Winsorized 10th & 90th percentile bounds
        p10 = float(np.percentile(prices, 10))
        p90 = float(np.percentile(prices, 90))

        return {
            "status": "AGGREGATED",
            "count": len(reports),
            "weighted_median": round(weighted_median, 2),
            "p10_bound": round(p10, 2),
            "p90_bound": round(p90, 2),
            "average_confidence": round(float(np.mean(weights)), 1)
        }


def aggregate_market_evidence(db: Session, commodity: str, market_id: str) -> Dict[str, Any]:
    """
    Fetches evidence reports for a commodity and market, running federated local aggregation.
    """
    reports_raw = db.query(EvidenceReport).filter(
        EvidenceReport.commodity == commodity,
        EvidenceReport.market_id == market_id,
        EvidenceReport.validation_status != "rejected"
    ).all()

    reports = [{
        "reported_price": r.reported_price,
        "reporter_role": r.reporter_role,
        "confidence_score": r.confidence_score
    } for r in reports_raw]

    aggregator = LocalFederatedAggregator()
    
    farmer_reports = [r for r in reports if r["reporter_role"] == "farmer_sale"]
    consumer_reports = [r for r in reports if r["reporter_role"] == "consumer_purchase"]
    retailer_reports = [r for r in reports if r["reporter_role"] == "retailer_purchase"]

    return {
        "commodity": commodity,
        "market_id": market_id,
        "total_reports": len(reports),
        "farmer_aggregate": aggregator.aggregate_reports(farmer_reports, ["farmer_sale"]),
        "consumer_aggregate": aggregator.aggregate_reports(consumer_reports, ["consumer_purchase"]),
        "retailer_aggregate": aggregator.aggregate_reports(retailer_reports, ["retailer_purchase"])
    }
