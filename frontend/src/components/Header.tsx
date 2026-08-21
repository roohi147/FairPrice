import React, { useState } from 'react';
import { ShieldCheck, UserCheck, BarChart3, Globe, Zap, Radio, RefreshCw, Sparkles } from 'lucide-react';
import { triggerLiveSync } from '../api';
import { getTranslation } from '../translations';

interface HeaderProps {
  currentView: 'citizen' | 'authority' | 'policy' | 'digitaltwin' | 'methodology';
  setCurrentView: (view: 'citizen' | 'authority' | 'policy' | 'digitaltwin' | 'methodology') => void;
  language: string;
  setLanguage: (lang: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, language, setLanguage }) => {
  const t = getTranslation(language);
  const [syncing, setSyncing] = useState(false);

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी (Hindi)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'bn', label: 'বাংলা (Bengali)' },
  ];

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const res = await triggerLiveSync();
      if (res.success) {
        window.dispatchEvent(new Event('liveDataRefreshed'));
      }
    } catch (err) {
      console.error("Live sync error:", err);
    } finally {
      setTimeout(() => setSyncing(false), 800);
    }
  };

  return (
    <header className="sticky top-0 z-50 glass-card bg-white/95 border-b border-purple-200/80 px-4 lg:px-8 py-3.5 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand Logo & Wordmark */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('citizen')}>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-700 via-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-purple-900/25">
            ⚖️
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-display font-black text-2xl tracking-tight text-purple-950">
                FairPrice <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">AI</span>
              </span>
              <button
                onClick={handleManualSync}
                title="Click to trigger instant live refresh from data.gov.in AGMARKNET stream"
                className="bg-purple-100/80 hover:bg-purple-200/80 text-purple-900 border border-purple-300/80 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center space-x-1.5 transition-all shadow-sm"
              >
                <Radio className={`w-3 h-3 text-purple-600 ${syncing ? 'animate-spin' : 'animate-pulse'}`} />
                <span>{syncing ? 'Syncing...' : 'Live Engine Active'}</span>
              </button>
            </div>
            <p className="text-xs text-purple-900/70 font-bold flex items-center space-x-1">
              <span>Real-Time Govt AGMARKNET Processing System</span>
              <Sparkles className="w-3 h-3 text-amber-500 inline" />
            </p>
          </div>
        </div>

        {/* Navigation Role Tabs */}
        <nav className="flex items-center bg-purple-100/60 p-1.5 rounded-2xl border border-purple-200/80 text-sm font-semibold flex-wrap gap-1.5">
          <button
            onClick={() => setCurrentView('citizen')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl transition-all ${
              currentView === 'citizen'
                ? 'bg-white text-purple-950 shadow-md font-extrabold ring-1 ring-purple-300'
                : 'text-purple-800 hover:text-purple-950 hover:bg-white/50'
            }`}
          >
            <UserCheck className="w-4 h-4 text-purple-600" />
            <span>{t.citizenCheck}</span>
          </button>

          <button
            onClick={() => setCurrentView('authority')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all ${
              currentView === 'authority'
                ? 'bg-white text-purple-950 shadow-md font-extrabold ring-1 ring-purple-300'
                : 'text-purple-800 hover:text-purple-950 hover:bg-white/50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>{t.authorityPortal}</span>
          </button>

          <button
            onClick={() => setCurrentView('policy')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all ${
              currentView === 'policy'
                ? 'bg-white text-purple-950 shadow-md font-extrabold ring-1 ring-purple-300'
                : 'text-purple-800 hover:text-purple-950 hover:bg-white/50'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-teal-600" />
            <span>{t.marketSpreads}</span>
          </button>

          {/* Digital Twin Simulator Tab (Flagship Feature) */}
          <button
            onClick={() => setCurrentView('digitaltwin')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-xl transition-all ${
              currentView === 'digitaltwin'
                ? 'bg-gradient-to-r from-purple-700 via-violet-700 to-indigo-700 text-white shadow-lg font-black ring-2 ring-purple-400'
                : 'bg-purple-200/80 text-purple-950 hover:bg-purple-300/80 border border-purple-300 font-extrabold'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>Digital Twin Simulator</span>
          </button>

          <button
            onClick={() => setCurrentView('methodology')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg transition-all ${
              currentView === 'methodology'
                ? 'bg-white text-purple-950 shadow-md font-extrabold ring-1 ring-purple-300'
                : 'text-purple-800 hover:text-purple-950 hover:bg-white/50'
            }`}
          >
            <span className="text-xs font-mono font-black text-purple-700">FPRI™</span>
            <span>{t.whitepaper}</span>
          </button>
        </nav>

        {/* Live Sync Trigger & Multilingual Selector */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="purple-gradient-btn font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition-all shadow-md"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Live Sync</span>
          </button>

          <div className="flex items-center space-x-1.5">
            <Globe className="w-4 h-4 text-purple-700" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-purple-50 border border-purple-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 shadow-sm"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

      </div>
    </header>
  );
};
