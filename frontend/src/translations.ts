export interface TranslationKeys {
  // Navigation & Role Tabs
  citizenCheck: string;
  authorityPortal: string;
  marketSpreads: string;
  whitepaper: string;
  mandiDashboard: string;
  askChat: string;
  anomalyFeed: string;
  realtimeMonitoring: string;

  // Category & Selectors
  categoryLabel: string;
  commodityLabel: string;
  mandiLabel: string;

  // Hero Card
  reasonabilityIndex: string;
  fairStatus: string;
  elevatedStatus: string;
  severeStatus: string;
  modalWholesale: string;
  estFairRetail: string;
  askButton: string;

  // Components
  seasonalBaseline: string;
  seasonalDesc: string;
  mspCostFloor: string;
  mspDesc: string;
  spatialSpread: string;
  spatialDesc: string;
  arrivalCorrelation: string;
  arrivalDesc: string;

  // Chart & Legends
  trendChartTitle: string;
  trendChartSub: string;
  modalPriceLegend: string;
  arrivalVolLegend: string;

  // Chat
  chatHeaderTitle: string;
  chatHeaderSub: string;
  hideToolTrace: string;
  showToolTrace: string;
  chatPlaceholder: string;
  executingTools: string;
  welcomeMsg: string;

  // Categories
  catVegetables: string;
  catFruits: string;
  catEdibleOils: string;
  catPulses: string;

  // Mandis
  mandis: Record<string, string>;

  // Commodities
  commodities: Record<string, string>;
}

export const translations: Record<string, TranslationKeys> = {
  en: {
    citizenCheck: "Citizen Price Check",
    authorityPortal: "Authority Portal",
    marketSpreads: "Market Spreads",
    whitepaper: "FPRI™ Whitepaper",
    mandiDashboard: "Mandi Dashboard",
    askChat: "Ask FairPrice AI Chat",
    anomalyFeed: "Live Anomaly Feed",
    realtimeMonitoring: "Real-Time AGMARKNET Price Monitoring",

    categoryLabel: "Category:",
    commodityLabel: "Commodity:",
    mandiLabel: "Mandi:",

    reasonabilityIndex: "FairPrice Reasonability Index™",
    fairStatus: "✅ Price is mathematically fair & grounded within seasonal norms",
    elevatedStatus: "⚠️ Price elevated compared to origin hubs — monitor spread",
    severeStatus: "🚨 Severe anomaly detected: High probability of market hoarding",
    modalWholesale: "Modal Wholesale",
    estFairRetail: "Est. Fair Retail",
    askButton: "Ask FairPrice AI to Explain Score",

    seasonalBaseline: "Seasonal Baseline",
    seasonalDesc: "Historical 30-day time-series residual deviation score.",
    mspCostFloor: "MSP & Cost Floor",
    mspDesc: "Price relative to official MSP floor baseline.",
    spatialSpread: "Spatial Market Spread",
    spatialDesc: "Spatial transport markup vs supply hub origin mandi.",
    arrivalCorrelation: "Arrival Correlation",
    arrivalDesc: "Price-arrival divergence signature (Hoarding Index).",

    trendChartTitle: "30-Day Wholesale Price & Arrival Volume Trend",
    trendChartSub: "Official AGMARKNET time-series for selected commodity & market",
    modalPriceLegend: "Modal Price (₹/quintal)",
    arrivalVolLegend: "Arrival Volume (Tonnes)",

    chatHeaderTitle: "Ask FairPrice AI",
    chatHeaderSub: "Zero Hallucination • Tool-Calling Connected to Real Govt Data",
    hideToolTrace: "Hide Tool Execution Trace",
    showToolTrace: "View Grounded Tool Traces",
    chatPlaceholder: "Ask e.g., 'Is ₹80/kg tomato in Delhi fair today?'",
    executingTools: "Executing Python tools & verifying government data...",
    welcomeMsg: "Hello! I am FairPrice AI. Ask me whether the price of tomatoes, onions, dal, or edible oils in any Indian mandi today is fair, backed strictly by government data.",

    catVegetables: "Vegetables (10)",
    catFruits: "Fruits (10)",
    catEdibleOils: "Edible Oils (10)",
    catPulses: "Pulses / Dals (10)",

    mandis: {
      "Azadpur": "Azadpur APMC (Delhi)",
      "Lasalgaon": "Lasalgaon APMC (Maharashtra)",
      "Kolar": "Kolar APMC (Karnataka)",
      "Agra": "Agra APMC (Uttar Pradesh)",
      "Indore": "Indore APMC (Madhya Pradesh)",
      "Chennai": "Chennai APMC (Tamil Nadu)",
      "Mumbai": "Mumbai APMC (Maharashtra)",
      "Bengaluru": "Bengaluru APMC (Karnataka)"
    },

    commodities: {
      "Onion": "Onion", "Tomato": "Tomato", "Potato": "Potato", "Green Chilli": "Green Chilli", "Brinjal": "Brinjal",
      "Cabbage": "Cabbage", "Cauliflower": "Cauliflower", "Okra/Bhindi": "Okra / Bhindi", "Garlic": "Garlic", "Ginger": "Ginger",
      "Apple": "Apple", "Banana": "Banana", "Mango": "Mango", "Orange": "Orange", "Papaya": "Papaya",
      "Pomegranate": "Pomegranate", "Guava": "Guava", "Watermelon": "Watermelon", "Grapes": "Grapes", "Pineapple": "Pineapple",
      "Mustard Oil": "Mustard Oil", "Groundnut Oil": "Groundnut Oil", "Sunflower Oil": "Sunflower Oil", "Soybean Oil": "Soybean Oil", "Palm Oil": "Palm Oil",
      "Coconut Oil": "Coconut Oil", "Sesame Oil": "Sesame Oil", "Rice Bran Oil": "Rice Bran Oil", "Cottonseed Oil": "Cottonseed Oil", "Olive Oil": "Olive Oil",
      "Tur/Arhar Dal": "Tur / Arhar Dal", "Chana Dal": "Chana Dal", "Moong Dal": "Moong Dal", "Urad Dal": "Urad Dal", "Masoor Dal": "Masoor Dal",
      "Rajma": "Rajma", "Kabuli Chana": "Kabuli Chana", "Black Gram": "Black Gram", "Green Gram": "Green Gram", "Matar/Peas": "Matar / Peas"
    }
  },
  hi: {
    citizenCheck: "नागरिक मूल्य जाँच",
    authorityPortal: "प्राधिकरण पोर्टल",
    marketSpreads: "बाजार स्प्रेड",
    whitepaper: "FPRI™ श्वेतपत्र",
    mandiDashboard: "मंडी डैशबोर्ड",
    askChat: "FairPrice AI चैट",
    anomalyFeed: "लाइव विसंगति फ़ीड",
    realtimeMonitoring: "वास्तविक समय AGMARKNET मूल्य निगरानी",

    categoryLabel: "श्रेणी:",
    commodityLabel: "वस्तु:",
    mandiLabel: "मंडी:",

    reasonabilityIndex: "FairPrice औचित्य सूचकांक™",
    fairStatus: "✅ मूल्य गणितीय रूप से उचित और मौसमी मानदंडों के भीतर है",
    elevatedStatus: "⚠️ मूल्य उत्पत्ति हब की तुलना में बढ़ा हुआ है — स्प्रेड पर नजर रखें",
    severeStatus: "🚨 गंभीर विसंगति: बाजार में जमाखोरी की उच्च संभावना",
    modalWholesale: "मॉडल थोक मूल्य",
    estFairRetail: "अनुमानित उचित खुदरा",
    askButton: "FairPrice AI से स्कोर समझाने को कहें",

    seasonalBaseline: "मौसमी आधार रेखा",
    seasonalDesc: "ऐतिहासिक 30-दिवसीय समय-श्रृंखला अवशेष विचलन स्कोर।",
    mspCostFloor: "एमएसपी और लागत फ़्लोर",
    mspDesc: "आधिकारिक एमएसपी फ़्लोर की तुलना में मूल्य।",
    spatialSpread: "स्थानिक बाजार स्प्रेड",
    spatialDesc: "आपूर्ति हब की तुलना में परिवहन मार्जिन।",
    arrivalCorrelation: "आगमन मात्रा सहसंबंध",
    arrivalDesc: "मूल्य-आगमन विचलन हस्ताक्षर (जमाखोरी सूचकांक)।",

    trendChartTitle: "30-दिवसीय थोक मूल्य और आगमन मात्रा रुझान",
    trendChartSub: "चयनित वस्तु और मंडी के लिए आधिकारिक AGMARKNET समय-श्रृंखला",
    modalPriceLegend: "मॉडल मूल्य (₹/क्विंटल)",
    arrivalVolLegend: "आगमन मात्रा (टन)",

    chatHeaderTitle: "FairPrice AI से पूछें",
    chatHeaderSub: "शून्य मतिभ्रम • सरकारी डेटा से जुड़ा टूल-कॉलिंग एजेंट",
    hideToolTrace: "टूल निष्पादन छिपाएं",
    showToolTrace: "ग्राउंडेड टूल ट्रेस देखें",
    chatPlaceholder: "पूछें जैसे, 'क्या दिल्ली में ₹80/किग्रा टमाटर उचित है?'",
    executingTools: "पायथन टूल निष्पादित हो रहे हैं और डेटा की पुष्टि हो रही है...",
    welcomeMsg: "नमस्ते! मैं FairPrice AI हूँ। आधिकारिक सरकारी AGMARKNET डेटा के आधार पर पूछें कि किसी मंडी में मूल्य उचित है या नहीं।",

    catVegetables: "सब्जियां (10)",
    catFruits: "फल (10)",
    catEdibleOils: "खाद्य तेल (10)",
    catPulses: "दालें / दलहन (10)",

    mandis: {
      "Azadpur": "आजादपुर मंडी (दिल्ली)",
      "Lasalgaon": "लासलगांव मंडी (महाराष्ट्र)",
      "Kolar": "कोलार मंडी (कर्नाटक)",
      "Agra": "आगरा मंडी (उत्तर प्रदेश)",
      "Indore": "इंदौर मंडी (मध्य प्रदेश)",
      "Chennai": "चेन्नई मंडी (तमिलनाडु)",
      "Mumbai": "मुंबई मंडी (महाराष्ट्र)",
      "Bengaluru": "बेंगलुरु मंडी (कर्नाटक)"
    },

    commodities: {
      "Onion": "प्याज (Onion)", "Tomato": "टमाटर (Tomato)", "Potato": "आलू (Potato)", "Green Chilli": "हरी मिर्च (Green Chilli)", "Brinjal": "बैंगन (Brinjal)",
      "Cabbage": "पत्तागोभी (Cabbage)", "Cauliflower": "फूलगोभी (Cauliflower)", "Okra/Bhindi": "भिंडी (Bhindi)", "Garlic": "लहसुन (Garlic)", "Ginger": "अदरक (Ginger)",
      "Apple": "सेब (Apple)", "Banana": "केला (Banana)", "Mango": "आम (Mango)", "Orange": "संतरा (Orange)", "Papaya": "पपीता (Papaya)",
      "Pomegranate": "अनार (Pomegranate)", "Guava": "अमरूद (Guava)", "Watermelon": "तरबूज (Watermelon)", "Grapes": "अंगूर (Grapes)", "Pineapple": "अनानास (Pineapple)",
      "Mustard Oil": "सरसों का तेल (Mustard Oil)", "Groundnut Oil": "मूंगफली का तेल (Groundnut Oil)", "Sunflower Oil": "सूरजमुखी तेल (Sunflower Oil)", "Soybean Oil": "सोयाबीन तेल (Soybean Oil)", "Palm Oil": "पाम तेल (Palm Oil)",
      "Coconut Oil": "नारियल तेल (Coconut Oil)", "Sesame Oil": "तिल का तेल (Sesame Oil)", "Rice Bran Oil": "राइस ब्रान तेल (Rice Bran Oil)", "Cottonseed Oil": "बिनौला तेल (Cottonseed Oil)", "Olive Oil": "जैतून का तेल (Olive Oil)",
      "Tur/Arhar Dal": "तुअर / अरहर दाल (Tur Dal)", "Chana Dal": "चना दाल (Chana Dal)", "Moong Dal": "मूंग दाल (Moong Dal)", "Urad Dal": "उड़द दाल (Urad Dal)", "Masoor Dal": "मसूर दाल (Masoor Dal)",
      "Rajma": "राजमा (Rajma)", "Kabuli Chana": "काबुली चना (Kabuli Chana)", "Black Gram": "काली उड़द (Black Gram)", "Green Gram": "साबुत मूंग (Green Gram)", "Matar/Peas": "मटर (Matar)"
    }
  },
  ta: {
    citizenCheck: "பயனர் விலை சரிபார்ப்பு",
    authorityPortal: "அதிகாரபூர்வ போர்டல்",
    marketSpreads: "சந்தை பரவல்",
    whitepaper: "FPRI™ வெள்ளை அறிக்கை",
    mandiDashboard: "மண்டி டாஷ்போர்டு",
    askChat: "FairPrice AI சாட்",
    anomalyFeed: "நேரலை முரண்பாடு ஊட்டம்",
    realtimeMonitoring: "நேரலை AGMARKNET விலை கண்காணிப்பு",

    categoryLabel: "வகை:",
    commodityLabel: "பொருள்:",
    mandiLabel: "சந்தை:",

    reasonabilityIndex: "FairPrice நியாயக் குறியீடு™",
    fairStatus: "✅ விலை பருவகால அளவுகளுக்குள் நியாயமானது",
    elevatedStatus: "⚠️ தோற்ற மையங்களுடன் ஒப்பிடும்போது விலை உயர்ந்துள்ளது",
    severeStatus: "🚨 தீவிர முரண்பாடு: சந்தை பதுக்கல் அதிக சாத்தியக்கூறு",
    modalWholesale: "மொத்த மாதிரி விலை",
    estFairRetail: "மதிப்பிடப்பட்ட சில்லறை",
    askButton: "FairPrice AI-யிடம் விளக்கம் கேட்கவும்",

    seasonalBaseline: "பருவகால அடிப்படை",
    seasonalDesc: "வரலாற்று 30-நாள் நேர-வரிசை விலகல் மதிப்பெண்.",
    mspCostFloor: "MSP செலவு தளம்",
    mspDesc: "அதிகாரப்பூர்வ MSP தளத்துடன் ஒப்பிடும்போது விலை.",
    spatialSpread: "இடஞ்சார்ந்த சந்தை பரவல்",
    spatialDesc: "போக்குவரத்து மற்றும் விநியோக மைய விளிம்பு.",
    arrivalCorrelation: "வருகை அளவு தொடர்பு",
    arrivalDesc: "விலை-வருகை முரண்பாடு (பதுக்கல் குறியீடு).",

    trendChartTitle: "30-நாள் மொத்த விலை மற்றும் வருகை அளவு போக்கு",
    trendChartSub: "தேர்ந்தெடுக்கப்பட்ட பொருள் மற்றும் சந்தைக்கான AGMARKNET தரவு",
    modalPriceLegend: "மாதிரி விலை (₹/குவிண்டால்)",
    arrivalVolLegend: "வருகை அளவு (டன்கள்)",

    chatHeaderTitle: "FairPrice AI-யிடம் கேட்கவும்",
    chatHeaderSub: "உண்மையான அரசு தரவுகளுடன் இணைக்கப்பட்ட AI சாட்",
    hideToolTrace: "கருவி தடத்தை மறை",
    showToolTrace: "கருவி தடங்களை காண்க",
    chatPlaceholder: "எ.கா. 'சென்னையில் தக்காளி ₹80/கிலோ நியாயமானதா?'",
    executingTools: "அரசு தரவு சரிபார்க்கப்படுகிறது...",
    welcomeMsg: "வணக்கம்! நான் FairPrice AI. எந்தவொரு இந்திய மண்டியிலும் காய்கறி, பருப்பு அல்லது எண்ணெய் விலைகள் நியாயமானதா என்று கேளுங்கள்.",

    catVegetables: "காய்கறிகள் (10)",
    catFruits: "பழங்கள் (10)",
    catEdibleOils: "சமையல் எண்ணெய்கள் (10)",
    catPulses: "பருப்பு வகைகள் (10)",

    mandis: {
      "Azadpur": "ஆசாாத்பூர் சந்தை (டெல்லி)",
      "Lasalgaon": "லாசல்காவ் சந்தை (மகாராஷ்டிரா)",
      "Kolar": "கோலார் சந்தை (கர்நாடகா)",
      "Agra": "ஆக்ரா சந்தை (உத்தரப் பிரதேசம்)",
      "Indore": "இந்தூர் சந்தை (மத்தியப் பிரதேசம்)",
      "Chennai": "சென்னை சந்தை (தமிழ்நாடு)",
      "Mumbai": "மும்பை சந்தை (மகாராஷ்டிரா)",
      "Bengaluru": "பெங்களூரு சந்தை (கர்நாடகா)"
    },

    commodities: {
      "Onion": "வெங்காயம் (Onion)", "Tomato": "தக்காளி (Tomato)", "Potato": "உருளைக்கிழங்கு (Potato)", "Green Chilli": "பச்சை மிளகாய் (Green Chilli)", "Brinjal": "கத்தரிக்காய் (Brinjal)",
      "Cabbage": "முட்டைக்கோஸ் (Cabbage)", "Cauliflower": "காலிஃப்ளவர் (Cauliflower)", "Okra/Bhindi": "வெண்டைக்காய் (Bhindi)", "Garlic": "பூண்டு (Garlic)", "Ginger": "இஞ்சி (Ginger)",
      "Apple": "ஆப்பிள் (Apple)", "Banana": "வாழைப்பழம் (Banana)", "Mango": "மாம்பழம் (Mango)", "Orange": "ஆரஞ்சு (Orange)", "Papaya": "பப்பாளி (Papaya)",
      "Pomegranate": "மாதுளை (Pomegranate)", "Guava": "கொய்யா (Guava)", "Watermelon": "தர்பூசணி (Watermelon)", "Grapes": "திராட்சை (Grapes)", "Pineapple": "அன்னாசி (Pineapple)",
      "Mustard Oil": "கடுகு எண்ணெய் (Mustard Oil)", "Groundnut Oil": "கடலை எண்ணெய் (Groundnut Oil)", "Sunflower Oil": "சூரியகாந்தி எண்ணெய் (Sunflower Oil)", "Soybean Oil": "சோயாபீன் எண்ணெய் (Soybean Oil)", "Palm Oil": "பாம் ஆயில் (Palm Oil)",
      "Coconut Oil": "தேங்காய் எண்ணெய் (Coconut Oil)", "Sesame Oil": "நல்லெண்ணெய் (Sesame Oil)", "Rice Bran Oil": "ரைஸ் பிரான் எண்ணெய் (Rice Bran Oil)", "Cottonseed Oil": "பருத்தி விதை எண்ணெய் (Cottonseed Oil)", "Olive Oil": "ஆலிவ் எண்ணெய் (Olive Oil)",
      "Tur/Arhar Dal": "துவரம் பருப்பு (Tur Dal)", "Chana Dal": "கடலைப் பருப்பு (Chana Dal)", "Moong Dal": "பாசிப் பருப்பு (Moong Dal)", "Urad Dal": "உளுத்தம் பருப்பு (Urad Dal)", "Masoor Dal": "மைசூர் பருப்பு (Masoor Dal)",
      "Rajma": "ராஜ்மா (Rajma)", "Kabuli Chana": "கொண்டைக்கடலை (Kabuli Chana)", "Black Gram": "கருப்பு உளுந்து (Black Gram)", "Green Gram": "பச்சை பயறு (Green Gram)", "Matar/Peas": "பட்டாணி (Matar)"
    }
  },
  te: {
    citizenCheck: "పౌరుల ధర తనిఖీ",
    authorityPortal: "అధికారిక పోర్టల్",
    marketSpreads: "మార్కెట్ స్ప్రెడ్స్",
    whitepaper: "FPRI™ శ్వేతపత్రం",
    mandiDashboard: "మండీ డాష్‌బోర్డ్",
    askChat: "FairPrice AI చాట్",
    anomalyFeed: "లైవ్ అసాధారణతల ఫీడ్",
    realtimeMonitoring: "రియల్ టైమ్ AGMARKNET ధరల పర్యవేక్షణ",

    categoryLabel: "వర్గం:",
    commodityLabel: "వస్తువు:",
    mandiLabel: "మండీ:",

    reasonabilityIndex: "FairPrice సమంజసత్వ సూచిక™",
    fairStatus: "✅ ధర గణితాత్మకంగా సమంజసమైనది",
    elevatedStatus: "⚠️ ఉత్పత్తి కేంద్రాలతో పోలిస్తే ధర పెరిగింది",
    severeStatus: "🚨 తీవ్రమైన అసాధారణత: నిల్వ ఉంచే అవకాశం ఎక్కువ",
    modalWholesale: "మోడల్ హోల్‌సేల్",
    estFairRetail: "అంచనా రిటైల్ ధర",
    askButton: "FairPrice AI ని వివరణ అడగండి",

    seasonalBaseline: "సీజనల్ బేస్‌లైన్",
    seasonalDesc: "చారిత్రక 30-రోజుల సమయ శ్రేణి విచలన స్కోరు.",
    mspCostFloor: "MSP మరియు వ్యయ ప్లాన్",
    mspDesc: "అధికారిక MSP కంటే ధర వ్యత్యాసం.",
    spatialSpread: "ప్రాంతీయ మార్కెట్ స్ప్రెడ్",
    spatialDesc: "రవాణా మార్జిన్ వ్యత్యాసం.",
    arrivalCorrelation: "రాక పరిమాణం అనుబంధం",
    arrivalDesc: "ధర-రాక విచలన సంకేతం (నిల్వ సూచిక).",

    trendChartTitle: "30-రోజుల హోల్‌సేల్ ధర మరియు రాక పరిమాణం ట్రెండ్",
    trendChartSub: "ఎంచుకున్న వస్తువు మరియు మార్కెట్ కోసం AGMARKNET డేటా",
    modalPriceLegend: "మోడల్ ధర (₹/క్వింటాల్)",
    arrivalVolLegend: "రాక పరిమాణం (టన్నులు)",

    chatHeaderTitle: "FairPrice AI ని అడగండి",
    chatHeaderSub: "ప్రభుత్వ డేటాతో అనుసంధానించబడిన AI చాట్",
    hideToolTrace: "టూల్ విశ్లేషణ దాచు",
    showToolTrace: "టూల్ విశ్లేషణ చూడండి",
    chatPlaceholder: "ఉదా. 'హైదరాబాద్‌లో టమోటా ₹80/కేజీ న్యాయమైనదేనా?'",
    executingTools: "డేటా విశ్లేషించబడుతోంది...",
    welcomeMsg: "నమస్కారం! నేను FairPrice AI. ఏ మార్కెట్‌లోనైనా ధరలు సమంజసంగా ఉన్నాయో లేదో నన్ను అడగండి.",

    catVegetables: "కూరగాయలు (10)",
    catFruits: "పండ్లు (10)",
    catEdibleOils: "వంట నూనెలు (10)",
    catPulses: "పప్పు ధాన్యాలు (10)",

    mandis: {
      "Azadpur": "ఆజాద్‌పూర్ మార్కెట్ (ఢిల్లీ)",
      "Lasalgaon": "లాసల్‌గావ్ మార్కెట్ (మహారాష్ట్ర)",
      "Kolar": "కోలార్ మార్కెట్ (కర్ణాటక)",
      "Agra": "ఆగ్రా మార్కెట్ (ఉత్తర ప్రదేశ్)",
      "Indore": "ఇండోర్ మార్కెట్ (మధ్యప్రదేశ్)",
      "Chennai": "చెన్నై మార్కెట్ (తమిళనాడు)",
      "Mumbai": "ముంబై మార్కెట్ (మహారాష్ట్ర)",
      "Bengaluru": "బెంగళూరు మార్కెట్ (కర్ణాటక)"
    },

    commodities: {
      "Onion": "ఉల్లిపాయ (Onion)", "Tomato": "టమోటా (Tomato)", "Potato": "బంగాళాదుంప (Potato)", "Green Chilli": "పచ్చి మిరపకాయలు (Green Chilli)", "Brinjal": "వంకాయ (Brinjal)",
      "Cabbage": "క్యారెట్/క్యాబేజీ (Cabbage)", "Cauliflower": "కాలీఫ్లవర్ (Cauliflower)", "Okra/Bhindi": "బెండకాయ (Bhindi)", "Garlic": "వెల్లుల్లి (Garlic)", "Ginger": "అల్లం (Ginger)",
      "Apple": "యాపిల్ (Apple)", "Banana": "అరటిపండు (Banana)", "Mango": "మామిడిపండు (Mango)", "Orange": "సంత్రా (Orange)", "Papaya": "బొప్పాయి (Papaya)",
      "Pomegranate": "దానిమ్మ (Pomegranate)", "Guava": "జామపండు (Guava)", "Watermelon": "పుచ్చకాయ (Watermelon)", "Grapes": "ద్రాక్ష (Grapes)", "Pineapple": "అనాసపండు (Pineapple)",
      "Mustard Oil": "ఆవనూనె (Mustard Oil)", "Groundnut Oil": "వేరుశనగ నూనె (Groundnut Oil)", "Sunflower Oil": "పొద్దుతిరుగుడు నూనె (Sunflower Oil)", "Soybean Oil": "సోయాబీన్ నూనె (Soybean Oil)", "Palm Oil": "పామ్ ఆయిల్ (Palm Oil)",
      "Coconut Oil": "కొబ్బరి నూనె (Coconut Oil)", "Sesame Oil": "నువ్వుల నూనె (Sesame Oil)", "Rice Bran Oil": "రైస్ బ్రాన్ ఆయిల్ (Rice Bran Oil)", "Cottonseed Oil": "పత్తి గింజల నూనె (Cottonseed Oil)", "Olive Oil": "ఆలివ్ ఆయిల్ (Olive Oil)",
      "Tur/Arhar Dal": "కందిపప్పు (Tur Dal)", "Chana Dal": "శనగపప్పు (Chana Dal)", "Moong Dal": "పెసరపప్పు (Moong Dal)", "Urad Dal": "మినపప్పు (Urad Dal)", "Masoor Dal": "ఎర్ర కందిపప్పు (Masoor Dal)",
      "Rajma": "రాజ్మా (Rajma)", "Kabuli Chana": "కాబూలీ శనగలు (Kabuli Chana)", "Black Gram": "మినప గుళ్ళు (Black Gram)", "Green Gram": "పెసలు (Green Gram)", "Matar/Peas": "బటానీలు (Matar)"
    }
  },
  bn: {
    citizenCheck: "নাগরিক মূল্য যাচাই",
    authorityPortal: "অথরিটি পোর্টাল",
    marketSpreads: "মার্কেট স্প্রেড",
    whitepaper: "FPRI™ হোয়াইটপেপার",
    mandiDashboard: "মন্ডি ড্যাশবোর্ড",
    askChat: "FairPrice AI চ্যাট",
    anomalyFeed: "লাইভ অসঙ্গতি ফিড",
    realtimeMonitoring: "রিয়েল-টাইম AGMARKNET মূল্য নজরদারি",

    categoryLabel: "শ্রেণী:",
    commodityLabel: "পণ্য:",
    mandiLabel: "মন্ডি:",

    reasonabilityIndex: "FairPrice যৌক্তিকতা সূচক™",
    fairStatus: "✅ মূল্য গাণিতিকভাবে ন্যায্য ও স্বাভাবিক সীমার মধ্যে",
    elevatedStatus: "⚠️ মূল্য উৎস কেন্দ্রের তুলনায় বেশি — স্প্রেড নজর রাখুন",
    severeStatus: "🚨 গুরুতর অসঙ্গতি: বাজার মজুতদারির উচ্চ সম্ভাবনা",
    modalWholesale: "মডেল পাইকারি দাম",
    estFairRetail: "আনুমানিক ন্যায্য খুচরা",
    askButton: "FairPrice AI কে ব্যাখ্যা করতে বলুন",

    seasonalBaseline: "ঋতুভিত্তিক বেসলাইন",
    seasonalDesc: "ঐতিহাসিক ৩০-দিনের সময়-সিরিজ বিচ্যুতি স্কোর।",
    mspCostFloor: "এমএসপি এবং খরচ ফ্লোর",
    mspDesc: "সরকারি এমএসপি ফ্লোরের তুলনায় মূল্য।",
    spatialSpread: "আঞ্চলিক মার্কেট স্প্রেড",
    spatialDesc: "পরিবহন ও সরবরাহ কেন্দ্রের মার্জিন।",
    arrivalCorrelation: "আমদানি পরিমাণ সম্পর্ক",
    arrivalDesc: "দাম-আমদানি বিচ্যুতি সূচক (মজুতদারি সূচক)।",

    trendChartTitle: "৩০-দিনের পাইকারি দাম ও আমদানি পরিমাণের প্রবণতা",
    trendChartSub: "নির্বাচিত পণ্য ও মণ্ডির জন্য সরকারি AGMARKNET তথ্য",
    modalPriceLegend: "মডেল দাম (₹/কুইন্টাল)",
    arrivalVolLegend: "আমদানি পরিমাণ (টন)",

    chatHeaderTitle: "FairPrice AI কে জিজ্ঞাসা করুন",
    chatHeaderSub: "সরকারি তথ্যের সাথে যুক্ত কৃত্রিম বুদ্ধিমত্তা",
    hideToolTrace: "টুল ট্রেস লুকান",
    showToolTrace: "টুল ট্রেস দেখুন",
    chatPlaceholder: "যেমন, 'আজ কলকাতায় আলুর দাম ₹৩০/কেজি কি ন্যায্য?'",
    executingTools: "তথ্য যাচাই করা হচ্ছে...",
    welcomeMsg: "নমস্কার! আমি FairPrice AI। যেকোনো ভারতীয় মণ্ডিতে সবজি, ফল বা ডালের দাম ন্যায্য কিনা আমাকে জিজ্ঞাসা করুন।",

    catVegetables: "সবজি (১০টি)",
    catFruits: "ফল (১০টি)",
    catEdibleOils: "ভোজ্য তেল (১০টি)",
    catPulses: "ডাল ও ডালজাতীয় (১০টি)",

    mandis: {
      "Azadpur": "আজাদপুর মন্ডি (দিল্লি)",
      "Lasalgaon": "লাসালগাঁও মন্ডি (মহারাষ্ট্র)",
      "Kolar": "কোলার মন্ডি (কর্ণাটক)",
      "Agra": "আগ্রা মন্ডি (উত্তর প্রদেশ)",
      "Indore": "ইন্দোর মন্ডি (মধ্য প্রদেশ)",
      "Chennai": "চেন্নাই মন্ডি (তামিলনাড়ু)",
      "Mumbai": "মুম্বাই মন্ডি (মহারাষ্ট্র)",
      "Bengaluru": "বেঙ্গালুরু মন্ডি (কর্ণাটক)"
    },

    commodities: {
      "Onion": "পিঁয়াজ (Onion)", "Tomato": "টমেটো (Tomato)", "Potato": "আলু (Potato)", "Green Chilli": "কাঁচা লঙ্কা (Green Chilli)", "Brinjal": "বেগুন (Brinjal)",
      "Cabbage": "বাঁধাকপি (Cabbage)", "Cauliflower": "ফুলকপি (Cauliflower)", "Okra/Bhindi": "ঢ্যাঁড়শ/ভেন্ডি (Bhindi)", "Garlic": "রসুন (Garlic)", "Ginger": "আদা (Ginger)",
      "Apple": "আপেল (Apple)", "Banana": "কলা (Banana)", "Mango": "আম (Mango)", "Orange": "কমলালেবু (Orange)", "Papaya": "পেঁপে (Papaya)",
      "Pomegranate": "ডালিম/বেদানা (Pomegranate)", "Guava": "পেয়ারা (Guava)", "Watermelon": "তরমুজ (Watermelon)", "Grapes": "আঙ্গুর (Grapes)", "Pineapple": "আনারস (Pineapple)",
      "Mustard Oil": "সরষের তেল (Mustard Oil)", "Groundnut Oil": "চিনাবাদাম তেল (Groundnut Oil)", "Sunflower Oil": "সূর্যমুখী তেল (Sunflower Oil)", "Soybean Oil": "সোয়াবিন তেল (Soybean Oil)", "Palm Oil": "পাম তেল (Palm Oil)",
      "Coconut Oil": "নারকেল তেল (Coconut Oil)", "Sesame Oil": "তিলের তেল (Sesame Oil)", "Rice Bran Oil": "রাইস ব্রান তেল (Rice Bran Oil)", "Cottonseed Oil": "তুলা বীজ তেল (Cottonseed Oil)", "Olive Oil": "জলপাই তেল (Olive Oil)",
      "Tur/Arhar Dal": "অড়হর ডাল (Tur Dal)", "Chana Dal": "ছোলার ডাল (Chana Dal)", "Moong Dal": "মুগ ডাল (Moong Dal)", "Urad Dal": "বিউলির ডাল (Urad Dal)", "Masoor Dal": "মসুর ডাল (Masoor Dal)",
      "Rajma": "রাজমা (Rajma)", "Kabuli Chana": "কাবুলি ছোলা (Kabuli Chana)", "Black Gram": "কালো বিউলি (Black Gram)", "Green Gram": "সবুজ মুগ (Green Gram)", "Matar/Peas": "মটরশুঁটি (Matar)"
    }
  }
};

export function getTranslation(lang: string): TranslationKeys {
  return translations[lang] || translations.en;
}
