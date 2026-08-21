import os
from typing import Dict, List

class Settings:
    PROJECT_NAME: str = "FairPrice AI (PRISM)"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # API Keys
    DATA_GOV_IN_API_KEY: str = os.getenv("DATA_GOV_IN_API_KEY", "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./fairprice.db")

    # Feature Flags
    ENABLE_INTERVENTION_SIMULATOR: bool = True
    ENABLE_CITIZEN_EVIDENCE_NETWORK: bool = True

    # Module 1: Intervention Simulator Settings
    INTERVENTION_DEFAULT_ALPHA: float = 0.45
    INTERVENTION_DEFAULT_CONFIDENCE_THRESHOLD: float = 60.0
    INTERVENTION_MAX_QUANTITY_QUINTALS: float = 500000.0
    INTERVENTION_MAX_DURATION_DAYS: int = 180

    # Module 2: Citizen Evidence Network Settings
    EVIDENCE_MIN_REPORT_COUNT: int = 3
    EVIDENCE_MAX_UPLOAD_MB: int = 5
    EVIDENCE_RETENTION_DAYS: int = 365
    EVIDENCE_REQUIRE_APPROXIMATE_LOCATION: bool = False
    
    # 4 Categorized Commodity Groups (10 items each = 40 total commodities)
    COMMODITY_CATEGORIES: Dict[str, List[str]] = {
        "Vegetables": [
            "Onion", "Tomato", "Potato", "Green Chilli", "Brinjal",
            "Cabbage", "Cauliflower", "Okra/Bhindi", "Garlic", "Ginger"
        ],
        "Fruits": [
            "Apple", "Banana", "Mango", "Orange", "Papaya",
            "Pomegranate", "Guava", "Watermelon", "Grapes", "Pineapple"
        ],
        "Edible Oils": [
            "Mustard Oil", "Groundnut Oil", "Sunflower Oil", "Soybean Oil", "Palm Oil",
            "Coconut Oil", "Sesame Oil", "Rice Bran Oil", "Cottonseed Oil", "Olive Oil"
        ],
        "Pulses (Dals)": [
            "Tur/Arhar Dal", "Chana Dal", "Moong Dal", "Urad Dal", "Masoor Dal",
            "Rajma", "Kabuli Chana", "Black Gram", "Green Gram", "Matar/Peas"
        ]
    }
    
    # Flattened Commodity List (All 40)
    COMMODITIES: List[str] = [
        # Vegetables
        "Onion", "Tomato", "Potato", "Green Chilli", "Brinjal",
        "Cabbage", "Cauliflower", "Okra/Bhindi", "Garlic", "Ginger",
        # Fruits
        "Apple", "Banana", "Mango", "Orange", "Papaya",
        "Pomegranate", "Guava", "Watermelon", "Grapes", "Pineapple",
        # Edible Oils
        "Mustard Oil", "Groundnut Oil", "Sunflower Oil", "Soybean Oil", "Palm Oil",
        "Coconut Oil", "Sesame Oil", "Rice Bran Oil", "Cottonseed Oil", "Olive Oil",
        # Pulses
        "Tur/Arhar Dal", "Chana Dal", "Moong Dal", "Urad Dal", "Masoor Dal",
        "Rajma", "Kabuli Chana", "Black Gram", "Green Gram", "Matar/Peas"
    ]
    
    # Launch Mandis/Markets (8 Major APMCs across India)
    MARKETS: List[Dict[str, str]] = [
        {"market": "Azadpur", "district": "Delhi", "state": "Delhi", "role": "Mega Consumption Hub"},
        {"market": "Lasalgaon", "district": "Nashik", "state": "Maharashtra", "role": "Supply Hub (Onion)"},
        {"market": "Kolar", "district": "Kolar", "state": "Karnataka", "role": "Supply Hub (Tomato)"},
        {"market": "Agra", "district": "Agra", "state": "Uttar Pradesh", "role": "Supply Hub (Potato)"},
        {"market": "Indore", "district": "Indore", "state": "Madhya Pradesh", "role": "Pulses Trade Hub"},
        {"market": "Chennai", "district": "Chennai", "state": "Tamil Nadu", "role": "Retail Consumer Hub"},
        {"market": "Mumbai", "district": "Mumbai", "state": "Maharashtra", "role": "Metropolitan Hub"},
        {"market": "Bengaluru", "district": "Bengaluru", "state": "Karnataka", "role": "Metropolitan Hub"}
    ]
    
    # Baseline Minimum Support Prices (MSP) / Operational Floor in Rs/Quintal
    MSP_BASELINES: Dict[str, float] = {
        # Vegetables
        "Onion": 1800.0, "Tomato": 1600.0, "Potato": 1400.0, "Green Chilli": 2400.0, "Brinjal": 1500.0,
        "Cabbage": 1200.0, "Cauliflower": 1350.0, "Okra/Bhindi": 2200.0, "Garlic": 4500.0, "Ginger": 3800.0,
        # Fruits
        "Apple": 6500.0, "Banana": 1800.0, "Mango": 3500.0, "Orange": 2800.0, "Papaya": 1500.0,
        "Pomegranate": 7200.0, "Guava": 2200.0, "Watermelon": 900.0, "Grapes": 4800.0, "Pineapple": 2600.0,
        # Edible Oils
        "Mustard Oil": 5950.0, "Groundnut Oil": 6750.0, "Sunflower Oil": 6200.0, "Soybean Oil": 5100.0, "Palm Oil": 4200.0,
        "Coconut Oil": 8500.0, "Sesame Oil": 7800.0, "Rice Bran Oil": 4800.0, "Cottonseed Oil": 4600.0, "Olive Oil": 18500.0,
        # Pulses
        "Tur/Arhar Dal": 7550.0, "Chana Dal": 5440.0, "Moong Dal": 8558.0, "Urad Dal": 7400.0, "Masoor Dal": 6425.0,
        "Rajma": 8200.0, "Kabuli Chana": 6800.0, "Black Gram": 7100.0, "Green Gram": 8100.0, "Matar/Peas": 4150.0
    }

settings = Settings()
