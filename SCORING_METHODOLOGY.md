# Mathematical Whitepaper: The FairPrice Reasonability Index™ (FPRI)

**System Specification & Technical Formulation**  
*FairPrice AI — Centralized Automated System for Price Estimation & Reasonability (PRISM)*

---

## 1. Executive Overview

The **FairPrice Reasonability Index™ (FPRI)** is an explainable, deterministic mathematical model that evaluates the economic fairness of essential agricultural commodity prices in real time across Indian APMC mandis. 

Rather than relying on black-box neural predictions or ungrounded generative AI guesses, FPRI computes a normalized score between **0 and 100**:
- **80 – 100**: **Fair / Normal Market Behavior** (Price within expected seasonal and economic bounds).
- **50 – 79**: **Elevated Risk / Moderate Anomaly** (Notable divergence driven by seasonal pressure or regional transport).
- **0 – 49**: **Severe Anomaly / High Hoarding Risk** (Unjustified price escalation combined with flat/falling arrivals).

---

## 2. Mathematical Formulation

The overall composite score $R(c, m, t)$ for commodity $c$ in market $m$ at date $t$ is computed as a weighted combination of four sub-indices:

$$R(c, m, t) = w_1 \cdot S_{\text{seasonal}} + w_2 \cdot S_{\text{msp}} + w_3 \cdot S_{\text{cross\_market}} + w_4 \cdot S_{\text{arrival\_correlation}}$$

Where the default weights satisfy $\sum_{i=1}^4 w_i = 1.0$:
- $w_1 = 0.35$ (Seasonal Baseline Deviation)
- $w_2 = 0.25$ (MSP Adjusted Floor & Cost Floor)
- $w_3 = 0.20$ (Cross-Market Spread Index)
- $w_4 = 0.20$ (Arrival Volume Correlation / Hoarding Signature)

---

## 3. Detailed Component Equations

### 3.1 Seasonal Baseline Deviation Index ($S_{\text{seasonal}}$)
Let $\hat{P}(c, m, t)$ be the expected baseline price forecasted by the time-series model (accounting for multi-year seasonality and inflation), and $P(c, m, t)$ be the actual modal wholesale price reported by AGMARKNET.

$$\delta_{\text{seasonal}} = \frac{P(c, m, t) - \hat{P}(c, m, t)}{\sigma_{\text{historical}}}$$

$$S_{\text{seasonal}} = \max\left(0, \min\left(100, 100 \cdot \exp\left(-\frac{\max(0, \delta_{\text{seasonal}})^2}{2}\right)\right)\right)$$

### 3.2 Minimum Support Price & Economic Floor ($S_{\text{msp}}$)
For commodities with government Minimum Support Price (MSP) baselines $P_{\text{MSP}}$, plus estimated processing/freight costs $C_{\text{freight}}$:

$$P_{\text{floor}} = P_{\text{MSP}} + C_{\text{freight}}$$

$$\text{Ratio} = \frac{P(c, m, t)}{P_{\text{floor}}}$$

$$S_{\text{msp}} = \begin{cases} 
100 & \text{if } 1.0 \le \text{Ratio} \le 1.4 \\
\max(0, 100 - 150 \cdot (\text{Ratio} - 1.4)) & \text{if } \text{Ratio} > 1.4 \\
\max(0, 100 \cdot \text{Ratio}) & \text{if } \text{Ratio} < 1.0 
\end{cases}$$

### 3.3 Cross-Market Spread Index ($S_{\text{cross\_market}}$)
Compares market price $P(c, m, t)$ against geographically connected baseline supply hubs $P(c, m_{\text{hub}}, t)$:

$$\text{Spread} = \frac{P(c, m, t) - P(c, m_{\text{hub}}, t) - C_{\text{transit}}}{\hat{P}(c, m_{\text{hub}}, t)}$$

$$S_{\text{cross\_market}} = \max\left(0, 100 - 200 \cdot \max(0, \text{Spread})\right)$$

### 3.4 Arrival Volume Divergence / Hoarding Signature ($S_{\text{arrival\_correlation}}$)
Detects the classic cartel/hoarding signature: **Price rising rapidly while market arrival volume $V(c, m, t)$ stays flat or drops**.

$$\text{Hoarding Index } H = \max\left(0, \Delta P \cdot (1 - \Delta V)\right) \quad \text{for } \Delta P > 0, \Delta V \le 0$$

$$S_{\text{arrival\_correlation}} = \max\left(0, 100 - 150 \cdot H\right)$$

---

## 4. Counterfactual Intervention Ranking Formula (Module 1)

$$\text{InterventionScore} = 0.30 \cdot S_{\text{farmer}} + 0.25 \cdot S_{\text{consumer}} + 0.20 \cdot S_{\text{volatility}} + 0.15 \cdot S_{\text{waste}} + 0.10 \cdot S_{\text{feasibility}}$$

- **Farmer Benefit ($S_{\text{farmer}}$)**: Protects farmer realization and prevents distress distant sales.
- **Consumer Benefit ($S_{\text{consumer}}$)**: Measures consumer retail price relief.
- **Volatility Reduction ($S_{\text{volatility}}$)**: Dampens price fluctuations across market hops.
- **Waste Reduction ($S_{\text{waste}}$)**: Minimizes physical transit & storage decay.
- **Feasibility ($S_{\text{feasibility}}$)**: Execution operational feasibility (0-100).

---

## 5. Price Transmission Integrity (PTI) Formula (Module 2)

$$\text{ExpectedSpread} = \text{Transport} + \text{Storage} + \text{Handling} + \text{Fees} + \text{ReasonableMargin}$$
$$\text{ObservedSpread} = \text{ConsumerPrice} - \text{FarmerSalePrice}$$
$$\text{UnexplainedGap} = \text{ObservedSpread} - \text{ExpectedSpread}$$
$$\text{PTI} = 100 \cdot \left(1 - \frac{|\text{ObservedSpread} - \text{ExpectedSpread}|}{\max(|\text{ExpectedSpread}|, \epsilon)}\right)$$

Citizen Evidence Confidence Formula:
$$\text{Confidence} = 0.25 \cdot T_{\text{validity}} + 0.20 \cdot L_{\text{consistency}} + 0.20 \cdot D_{\text{evidence}} + 0.20 \cdot P_{\text{agreement}} + 0.15 \cdot H_{\text{reliability}}$$

---

## 6. Grounded LLM Integration Protocol

The composite FPRI score, InterventionScore, and PTI metrics are computed strictly by Python deterministic functions. The LLM **never calculates or guesses numbers** — its role is purely to synthesize the quantitative evidence into natural, empathetic, multilingual explanations for citizens, enforcement officers, and policy makers.
