import React, { useState } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { AskFairPriceChat } from './components/AskFairPriceChat';
import { MarketComparison } from './components/MarketComparison';
import { AuthorityView } from './components/AuthorityView';
import { MethodologyPage } from './components/MethodologyPage';
import { DigitalTwin } from './components/DigitalTwin';
import { getTranslation } from './translations';
import { MessageSquare, LayoutDashboard } from 'lucide-react';

export function App() {
  const [currentView, setCurrentView] = useState<'citizen' | 'authority' | 'policy' | 'digitaltwin' | 'methodology'>('citizen');
  const [language, setLanguage] = useState<string>('en');

  const t = getTranslation(language);

  const [selectedCommodity, setSelectedCommodity] = useState<string>('Onion');
  const [selectedMarket, setSelectedMarket] = useState<string>('Lasalgaon');
  const [chatInitialQuery, setChatInitialQuery] = useState<string>('');

  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'chat'>('dashboard');

  const handleAskAI = (queryText: string) => {
    setChatInitialQuery(queryText);
    setActiveSubTab('chat');
  };

  return (
    <div className="min-h-screen bg-sand-100 flex flex-col text-gray-900 selection:bg-emerald-800 selection:text-white">
      
      {/* Sticky Top Header */}
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        language={language}
        setLanguage={setLanguage}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        
        {/* Role View 1: Citizen View */}
        {currentView === 'citizen' && (
          <div className="space-y-6">
            
            {/* Citizen Sub-Navigation Bar */}
            <div className="flex items-center justify-between border-b border-sand-300 pb-3">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveSubTab('dashboard')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeSubTab === 'dashboard'
                      ? 'bg-emerald-800 text-white shadow'
                      : 'bg-white text-gray-600 hover:bg-sand-200 border border-sand-300'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t.mandiDashboard}</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('chat')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeSubTab === 'chat'
                      ? 'bg-emerald-800 text-white shadow'
                      : 'bg-white text-gray-600 hover:bg-sand-200 border border-sand-300'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  <span>{t.askChat}</span>
                </button>
              </div>

              <span className="text-xs text-gray-500 font-semibold hidden md:inline">
                {t.realtimeMonitoring}
              </span>
            </div>

            {/* Sub-Tab Content */}
            {activeSubTab === 'dashboard' && (
              <Dashboard
                selectedCommodity={selectedCommodity}
                setSelectedCommodity={setSelectedCommodity}
                selectedMarket={selectedMarket}
                setSelectedMarket={setSelectedMarket}
                onAskAI={handleAskAI}
                language={language}
              />
            )}

            {activeSubTab === 'chat' && (
              <AskFairPriceChat
                language={language}
                initialQuery={chatInitialQuery}
              />
            )}

          </div>
        )}

        {/* Role View 2: Authority Portal */}
        {currentView === 'authority' && (
          <AuthorityView />
        )}

        {/* Role View 3: Policy Market Spreads */}
        {currentView === 'policy' && (
          <MarketComparison />
        )}

        {/* Role View 4: Price Shock Digital Twin Simulator */}
        {currentView === 'digitaltwin' && (
          <DigitalTwin
            selectedCommodity={selectedCommodity}
            setSelectedCommodity={setSelectedCommodity}
            selectedMarket={selectedMarket}
            setSelectedMarket={setSelectedMarket}
            language={language}
          />
        )}

        {/* Role View 5: Published FPRI Whitepaper */}
        {currentView === 'methodology' && (
          <MethodologyPage />
        )}

      </main>

      {/* Footer */}
      <footer className="mt-12 bg-emerald-950 text-white py-6 border-t border-emerald-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 font-display">
            <span className="font-extrabold text-emerald-400">FairPrice AI (PRISM Engine)</span>
            <span className="text-emerald-300">• Official Govt AGMARKNET Data</span>
          </div>

          <div className="flex items-center space-x-4 text-emerald-200 font-medium">
            <span>Powered by data.gov.in</span>
            <span>•</span>
            <span>Deterministic Grounded Claude AI</span>
            <span>•</span>
            <button onClick={() => setCurrentView('digitaltwin')} className="underline text-purple-300 hover:text-white font-bold">
              Digital Twin Simulator
            </button>
            <span>•</span>
            <button onClick={() => setCurrentView('methodology')} className="underline hover:text-white">
              FPRI™ Whitepaper
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
