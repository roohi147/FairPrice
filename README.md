# FairPrice AI (PRISM) — Price Reasonability & Intelligence System for Mandis

> **A Centralized Automated System for Commodity Price Estimation & Reasonability**  
> Powered by Real Indian Government Data (AGMARKNET / data.gov.in) with Grounded Multilingual LLM Narration, PRISM Counterfactual Intervention Simulator, and Federated Citizen-Mandi Evidence Network.

---

## 🌟 Pitch & Core Purpose

When tomato or onion prices skyrocket to ₹80–₹120/kg, consumers and officials face a fundamental question: **Is this price surge caused by a genuine supply failure, or is someone hoarding stock?**

**FairPrice AI** provides instant, explainable answers. By ingesting daily wholesale prices and arrival volumes from AGMARKNET mandis across India, computing the mathematical **FairPrice Reasonability Index™ (0–100)**, and deploying a zero-hallucination tool-grounded LLM, FairPrice AI empowers:
1. **Citizens**: Check if local retail/wholesale commodity prices are fair in their native language (English, Hindi, Tamil, Telugu, Bengali) with voice I/O and submit crowdsourced purchase evidence.
2. **Enforcement Authorities**: Receive instant anomaly alerts on suspected hoarding signatures (price rising + arrivals falling), generate official PDF inspection reports, and validate citizen evidence reports.
3. **Policy Analysts**: Simulate counterfactual policy interventions (buffer stock release, route optimization, emergency procurement) and trace multi-stage price transmission (Farmer → Mandi → Retailer → Consumer).

---

## 🏗️ Modules & Capabilities

### 👑 Module 1: PRISM Counterfactual Intervention Simulator
- Counterfactual scenario modeling for policy cells (`buffer_stock_release`, `arrival_diversion`, `emergency_procurement`, `transport_route_optimization`, `temporary_storage_release`, `inspection_intensification`, `mandi_capacity_expansion`).
- Market graph network topology with spatial decay spillover.
- Multi-factor `InterventionScore` counterfactual ranking (Farmer 30%, Consumer 25%, Volatility 20%, Waste 15%, Feasibility 10%).

### 👑 Module 2: Federated Citizen–Mandi Evidence Network
- Measures farmer-to-consumer price spread and Price Transmission Integrity (PTI).
- Privacy-preserving federated group aggregation ($N \ge 3$ threshold, zero exact household GPS or identity data stored).
- Deterministic 5-factor Evidence Confidence Score (Timestamp, Location, Document Hash, Peer Agreement, Reliability).

---

## 📁 Repository Structure

```
d:/hackathon/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app & REST endpoints
│   │   ├── config.py                  # Settings, commodities, mandis & feature flags
│   │   ├── database.py                # SQLAlchemy ORM models & database setup
│   │   ├── api/
│   │   │   ├── interventions.py       # Module 1 REST router (/api/v1/interventions/*)
│   │   │   └── evidence.py            # Module 2 REST router (/api/v1/evidence/*)
│   │   ├── schemas/
│   │   │   ├── intervention.py        # Module 1 Pydantic schemas
│   │   │   └── evidence.py            # Module 2 Pydantic schemas
│   │   └── services/
│   │       ├── ingestion.py           # AGMARKNET API parser & fallback cache
│   │       ├── scoring.py             # FairPrice Reasonability Index™ engine
│   │       ├── anomaly.py             # Isolation Forest anomaly pipeline
│   │       ├── digital_twin.py        # Price Shock Digital Twin engine
│   │       ├── intervention_simulator.py # Counterfactual scenario solver
│   │       ├── citizen_evidence.py    # Evidence submission & confidence calculation
│   │       ├── price_transmission.py  # Price Transmission Integrity (PTI) engine
│   │       ├── federated_aggregation.py # Federated weighted median aggregator
│   │       ├── receipt_verification.py# SHA-256 document verification
│   │       └── agent.py               # Grounded Claude 14-tool Agent
│   ├── tests/
│   │   ├── test_interventions.py      # Module 1 pytest suite
│   │   └── test_evidence.py           # Module 2 pytest suite
│   ├── seed_data.py                   # Pre-populated real government dataset
│   └── requirements.txt               # Backend Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/                # Dashboard, DigitalTwin, InterventionSimulator, PriceSpreadWaterfall, etc.
│   │   ├── App.tsx                    # Main React Application
│   │   ├── index.css                  # Tailwind + Custom Design System tokens
│   │   └── api.ts                     # API Client service
│   ├── package.json                   # Frontend dependencies
│   └── vite.config.ts                 # Vite configuration
├── PRISM_NEW_FEATURES.md              # Extended technical architecture whitepaper
├── DATA_SOURCES.md                    # Real government dataset specifications
├── SCORING_METHODOLOGY.md             # Mathematical mini-whitepaper for FPRI™ & PTI
├── DIFFERENTIATORS.md                 # Product & technical moats log
└── README.md                          # Project documentation
```

---

## 🛠️ Quick Start Guide

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & `npm`

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
python seed_data.py            # Seeds real government mandi time-series data
python -m uvicorn app.main:app --reload --port 8000
```
Backend API will run at `http://127.0.0.1:8000` (OpenAPI docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend Web UI will run at `http://127.0.0.1:5173`.
