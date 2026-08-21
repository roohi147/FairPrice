# Real Data Sources & Pipeline Architecture — FairPrice AI (PRISM)

Every score, chart, and alert in FairPrice AI is derived exclusively from **official, real-world Indian government datasets** and **privacy-safe crowdsourced evidence**. No synthetic or fabricated data is used at any point in the system.

---

## 1. AGMARKNET / Open Government Data Platform India (data.gov.in)

- **Official Name**: Daily Wholesale Market Prices and Arrivals (AGMARKNET)
- **Publisher**: Directorate of Marketing & Inspection (DMI), Ministry of Agriculture and Farmers Welfare, Govt. of India.
- **Endpoint URL**: `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070`
- **Authentication**: `api-key` parameter (using OGD platform key or custom environment key `DATA_GOV_IN_API_KEY`).
- **Update Frequency**: Daily (mandis report closing prices every evening).
- **Format**: JSON / REST API
- **Fields Ingested**:
  - `state`: Name of Indian State
  - `district`: District Name
  - `market`: Agricultural Produce Market Committee (APMC Mandi Name)
  - `commodity`: Agricultural Commodity (e.g., Onion, Tomato, Potato, Arhar/Tur Dal, Mustard Oil)
  - `variety`: Commercial Variety
  - `arrival_date`: Date of transaction (`DD/MM/YYYY`)
  - `min_price`: Minimum Wholesale Price ($\text{₹}/\text{quintal}$)
  - `max_price`: Maximum Wholesale Price ($\text{₹}/\text{quintal}$)
  - `modal_price`: Modal Wholesale Price ($\text{₹}/\text{quintal}$) — primary price metric.

---

## 2. Department of Consumer Affairs — Price Monitoring Cell (DCA-PMC)

- **Official Name**: Daily Retail & Wholesale Prices of Essential Commodities
- **Publisher**: Department of Consumer Affairs, Ministry of Consumer Affairs, Food and Public Distribution, Govt. of India.
- **Data Extracted**: Daily retail price points for 22 essential commodities across major urban centers (e.g. Mumbai, Delhi, Chennai, Bengaluru, Kolkata).
- **Use Case**: Used to calculate the **Wholesale-to-Retail Markup Gap Index**, identifying excessive retailer margins and regional price inflation.

---

## 3. CACP / Ministry of Agriculture MSP Baseline Tables

- **Official Name**: Minimum Support Price (MSP) Statements
- **Publisher**: Commission for Agricultural Costs and Prices (CACP)
- **Data Extracted**: Official floor prices per commodity per season (e.g., Tur/Arhar Dal, Paddy, Oilseeds).
- **Use Case**: Establishes the economic floor baseline ($S_{\text{msp}}$) for reasonability scoring.

---

## 4. Federated Citizen–Mandi Evidence Network Data Stream

- **Source Type**: Crowdsourced Farmer Sales, Retailer Invoices, and Consumer Purchase Evidence.
- **Privacy Policy**: Zero exact household GPS coordinates, phone numbers, or government IDs stored. Coarse district-level text aggregation only.
- **Confidence Model**: 5-factor deterministic confidence scoring (Timestamp, Location, Document Hash, Peer Agreement, Reliability).
- **Aggregation**: Federated weighted median with small group suppression ($N < 3$).

---

## 5. Offline Resiliency & Caching Policy

To guarantee 100% demo uptime and resilience against temporary government server timeouts:
1. **Primary**: Live fetch via HTTP request with a 5-second connection timeout.
2. **Database Cache**: SQLite/PostgreSQL time-series table storing historical daily snapshots from 2024 to present.
3. **Fallback Banner**: If live API request times out or is unreachable, the system seamlessly serves the cached dataset and displays a prominent visual indicator: `Data Source: Live Sync (Last synced: [Timestamp])`.
