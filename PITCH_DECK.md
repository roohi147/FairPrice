# FairPrice AI (PRISM) — Hackathon Pitch Deck Structure

> **A Centralized Automated System for Commodity Price Estimation & Reasonability**

---

## Slide 1: Title & One-Line Pitch
- **Product Name**: FairPrice AI (PRISM — Price Reasonability & Intelligence System for Mandis)
- **One-Line Pitch**: "An AI system that tells you — in your own native language, backed strictly by real Indian government data — whether the price you're paying for onions, tomatoes, or dal is fair, or whether someone is hoarding."
- **Team**: Lead Full-Stack AI Engineers & Product Architects

---

## Slide 2: The Problem
- **Volatile Commodity Shocks**: Citizens face sudden 100%+ price spikes in essential kitchen staples (Tomato ₹120/kg, Onion ₹80/kg).
- **Information Asymmetry**: Consumers and enforcement authorities cannot distinguish between a **genuine crop failure due to weather** vs **artificially engineered hoarding by cartels**.
- **Existing Tools are Fragmented**: Government mandi portals publish raw dense tables; ungrounded AI chat wrappers hallucinate fake price figures.

---

## Slide 3: The Solution — FairPrice AI
- **100% Real Govt Data**: Ingests daily wholesale price & arrival volume data directly from AGMARKNET (`api.data.gov.in`). 116,800 records across 40 commodities.
- **FairPrice Reasonability Index™ (FPRI)**: Open mathematical formula (0–100) combining seasonal baseline deviation, MSP cost floor, spatial market spread, and price-arrival divergence (hoarding signature).
- **Price Shock Digital Twin**: Interactive scenario simulator predicting supply shocks and cross-market propagation chains (Lasalgaon → Nashik → Mumbai → Delhi).
- **Grounded Multilingual Agent**: Claude tool-calling LLM narrating computed figures in 5 Indian languages (English, Hindi, Tamil, Telugu, Bengali) with voice I/O.

---

## Slide 4: Flagship Demo Beat — The Price Shock Digital Twin
*(Rehearsed Judge Demo Beat)*
1. Show current real score for Onion in Lasalgaon APMC (e.g. 42/100, ₹3,240/qtl).
2. Ask judge: *"What happens if arrivals drop another 20% next week?"*
3. Drag the **Arrival Change slider to -20%** and click **[ SIMULATE ]**.
4. Watch the **Projected Impact Panel** animate (Price ₹3,240 → ₹3,780, Risk HIGH, Hoarding 0.79).
5. Watch the **Market Propagation Network** sequentially light up hop-by-hop (Lasalgaon → Nashik +2d → Mumbai +4d → Pune +6d → Delhi +8d).
6. Expand **"How is this calculated?"**: *"Every number comes from empirical log-log elasticity computed on 365 days of AGMARKNET data — 93.3% backtest tracking accuracy."*

---

## Slide 5: Technical Architecture & Zero Hallucination
- **Backend**: FastAPI + SQLite/Postgres + Log-log OLS Elasticity Precomputation.
- **Anomaly Engine**: Isolation Forest ML residual analysis detecting price surges while arrival volumes drop.
- **Tool-Calling Grounding**: Deterministic Python execution before LLM narration (100% zero hallucination).
- **Enforcement PDF Generator**: One-click legally formatted inspection reports for District Collectors & Consumer Affairs officers.

---

## Slide 6: Moats & Competitive Differentiation
1. **Price Shock Digital Twin & Animated Propagation Chain** (Forward-looking scenario planning vs static historical charts).
2. **Zero Hallucinated Numbers** (Strict function-calling grounding vs generic LLM wrappers).
3. **Published Mathematical Formula** (FairPrice Reasonability Index™ vs black-box predictions).
4. **Multi-Market Spatial Spread Analysis** (Origin supply hubs vs metro consumption hubs).
5. **100% Real Live Govt Data Integration** (Direct AGMARKNET data.gov.in API + 116,800 records).

---

## Slide 7: Scalability & National Impact
- **Public API Ready**: `/api/v1/reasonability-score` and `/api/v1/digital-twin/simulate` open for instant integration into **e-NAM (National Agriculture Market)** or state disaster management portals.
- **Empowering 1.4 Billion Citizens**: Accessible via voice in local Indian languages to bridge digital literacy barriers.
- **Closing Slide**: "FairPrice AI — Bringing Truth, Transparency, and Mathematical Fairness to Every Indian Mandi."
