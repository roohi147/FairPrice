# PRISM Extended Architecture: Intervention Simulator & Federated Evidence Network

This document provides a comprehensive technical architecture overview for **Module 1 (PRISM Intervention Simulator)** and **Module 2 (Federated Citizen–Mandi Evidence Network)** extended onto the FairPrice AI (PRISM) platform.

---

## 1. Executive Summary & Non-Claims

- **Module 1 Objective**: Provide counterfactual policy scenario modeling for disaster management cells, policy analysts, and agricultural authorities ("What happens if stock is released or redirected?").
- **Module 2 Objective**: Measure multi-stage price transmission from farmer gate to retail consumer (Farmer → Mandi → Wholesaler → Retailer → Consumer) using privacy-preserving crowdsourced evidence.
- **Zero-Hallucination Grounding**: Every numerical claim strictly originates from deterministic Python calculations, Pydantic schemas, or database records. Provenance tags (`observed`, `estimated`, `simulated`) are attached to every metric.
- **Strict Non-Claims**:
  - The system **never** classifies a market as fraudulent solely from citizen reports or model outputs.
  - The system **never** presents hypothetical counterfactual outputs as actual executed government directives.
  - All automated investigation outputs use neutral language (`possible transmission gap`, `requires authority review`).

---

## 2. System Architecture & Component Diagram

```mermaid
graph TD
    A["AGMARKNET / data.gov.in Live Stream"] --> B["MandiRecord Store"]
    C["Crowdsourced Citizen Reports"] --> D["EvidenceReport Store (Anonymized)"]
    
    subgraph "Module 1: Intervention Simulator"
        B --> E["Market Graph Network Builder"]
        E --> F["Counterfactual Supply-Demand Solver"]
        F --> G["Cross-Market Spillover Decay Engine"]
        G --> H["Multi-Factor InterventionScore Ranker"]
    end
    
    subgraph "Module 2: Federated Evidence Network"
        D --> I["Deterministic 5-Factor Confidence Calculator"]
        D --> J["Local Federated Aggregator (Weighted Median & N >= 3 Threshold)"]
        J --> K["Price Transmission Integrity (PTI) Engine"]
    end
    
    H --> L["FastAPI REST Endpoints (/api/v1/interventions/*)"]
    K --> M["FastAPI REST Endpoints (/api/v1/evidence/*)"]
    
    L --> N["Grounded Claude AI Agent Tool Calling"]
    M --> N
    
    N --> O["Vite React Colorful Light Theme UI"]
```

---

## 3. Module 1: Counterfactual Intervention Simulator

### 3.1 Mathematical Formulation
Baseline Price Equation:
$$P_{\text{next}} = P_{\text{current}} \cdot \left(1 + \alpha \cdot \frac{\Delta_{\text{demand}} - \Delta_{\text{supply}}}{\max(V_{\text{current}}, \epsilon)}\right)$$

Where:
- $P_{\text{current}}$ is the observed modal price from AGMARKNET.
- $V_{\text{current}}$ is current observed daily arrivals (quintals).
- $\Delta_{\text{supply}}$ is the intervention-induced daily supply injection.
- $\alpha$ is the commodity-region log-log sensitivity elasticity parameter (default = 0.45).

Cross-Market Spillover Decay:
$$\Delta P_{\text{target}}(k) = \Delta P_{\text{origin}} \cdot (0.80)^k$$

InterventionScore Ranking Formula (0-100):
$$\text{InterventionScore} = 0.30 \cdot S_{\text{farmer}} + 0.25 \cdot S_{\text{consumer}} + 0.20 \cdot S_{\text{volatility}} + 0.15 \cdot S_{\text{waste}} + 0.10 \cdot S_{\text{feasibility}}$$

---

## 4. Module 2: Federated Citizen–Mandi Evidence Network

### 4.1 5-Factor Deterministic Evidence Confidence Score
$$\text{Confidence} = 0.25 \cdot T_{\text{validity}} + 0.20 \cdot L_{\text{consistency}} + 0.20 \cdot D_{\text{evidence}} + 0.20 \cdot P_{\text{agreement}} + 0.15 \cdot H_{\text{reliability}}$$

### 4.2 Price Transmission Integrity (PTI) Formula
$$\text{ExpectedSpread} = \text{Transport} + \text{Storage} + \text{Handling} + \text{Fees} + \text{ReasonableMargin}$$
$$\text{ObservedSpread} = \text{ConsumerPrice} - \text{FarmerSalePrice}$$
$$\text{UnexplainedGap} = \text{ObservedSpread} - \text{ExpectedSpread}$$
$$\text{PTI} = 100 \cdot \left(1 - \frac{|\text{ObservedSpread} - \text{ExpectedSpread}|}{\max(|\text{ExpectedSpread}|, \epsilon)}\right)$$

### 4.3 Federated Aggregator Adapter Pattern
```python
from typing import Protocol, List, Dict, Any

class AggregationProvider(Protocol):
    def aggregate_reports(
        self,
        reports: List[Dict[str, Any]],
        group_by: List[str]
    ) -> Dict[str, Any]:
        ...
```
Future adapters include:
- `SecureMultipartyAggregationAdapter`
- `DistrictDataCustodianAdapter`
- `CooperativeFederatedLearningAdapter`

---

## 5. REST API Specifications

### Module 1 Endpoints
- `POST /api/v1/interventions/simulate`
- `POST /api/v1/interventions/compare`
- `GET /api/v1/interventions/scenarios/{scenario_id}`
- `GET /api/v1/interventions/recommendations`
- `POST /api/v1/interventions/validate-assumptions`

### Module 2 Endpoints
- `POST /api/v1/evidence/reports`
- `GET /api/v1/evidence/reports/{report_id}`
- `POST /api/v1/evidence/reports/{report_id}/review`
- `GET /api/v1/evidence/market/{market_id}`
- `GET /api/v1/evidence/price-transmission`
- `GET /api/v1/evidence/heatmap`
- `POST /api/v1/evidence/verify-document`

---

## 6. Grounded Claude Agent Tools
1. `simulate_intervention`
2. `compare_interventions`
3. `get_intervention_recommendations`
4. `explain_simulation_assumptions`
5. `submit_citizen_evidence`
6. `get_price_transmission`
7. `get_evidence_quality`
8. `get_market_evidence_summary`
9. `explain_price_spread`
