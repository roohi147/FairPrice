# How the AI Stays Honest: Zero-Hallucination Tool-Grounding Architecture

**FairPrice AI (PRISM Engine)**

---

## The Fundamental Problem with LLMs in Financial & Commodity Markets

Standard LLMs (Large Language Models) are text pattern predictors. When asked: *"Is ₹80/kg tomato in Delhi fair today?"*, an ungrounded LLM will invent a convincing, authoritative-sounding answer — complete with made-up baseline prices, fake historical trends, and hallucinated inflation percentages. 

In public policy and market enforcement, **hallucinated financial numbers are unacceptable**.

---

## The FairPrice AI Solution: Strict Deterministic Function Calling

FairPrice AI completely separates **quantitative computation** from **natural language narration**:

```
┌──────────────────────────────────────────────┐
│                  User Query                  │
│ "Is ₹80/kg tomato in Delhi fair today?"      │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│           Anthropic Claude LLM Agent         │
│ System Prompt: "You may ONLY state numbers   │
│ returned by function execution traces."      │
└──────────────────────┬───────────────────────┘
                       │ Calls Tool: get_reasonability_score("Tomato", "Azadpur")
                       ▼
┌──────────────────────────────────────────────┐
│          Deterministic Python Engine         │
│  1. Queries SQLite/Postgres AGMARKNET DB     │
│  2. Computes FPRI Score: 51.6 / 100          │
│  3. Computes MSP Floor: ₹1,840 / quintal     │
│  4. Computes Est. Fair Retail: ₹141.72 / kg  │
└──────────────────────┬───────────────────────┘
                       │ Returns Exact JSON Data Payload
                       ▼
┌──────────────────────────────────────────────┐
│              Multilingual Narration          │
│ Synthesizes exact figures into English,     │
│ Hindi, Tamil, Telugu, or Bengali.            │
└──────────────────────────────────────────────┘
```

---

## 🛡️ 4 Anti-Hallucination Guarantees for Judges

1. **Deterministic FPRI Formula**: Every score (0–100) is calculated by mathematical equations ($S_{\text{seasonal}}, S_{\text{msp}}, S_{\text{cross\_market}}, S_{\text{arrival\_correlation}}$) written in Python code — never predicted by a neural network.
2. **Strict Tool Execution Requirement**: System prompts force Claude to invoke `get_reasonability_score`, `get_anomaly_details`, or `compare_markets` before answering.
3. **Inspectable Tool Execution Traces**: Users and judges can click **"View Grounded Tool Traces"** directly in the chat UI to inspect raw JSON payloads returned by backend Python functions.
4. **Honest Non-Accusatory Classification**: Anomalies are flagged as *"pattern consistent with supply contraction"* or *"elevated spatial spread"*, eliminating dangerous false accusations against traders.
