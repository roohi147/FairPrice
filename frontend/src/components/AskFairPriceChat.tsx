import React, { useState, useEffect, useRef } from 'react';
import { postChatQuery } from '../api';
import { getTranslation } from '../translations';
import { Send, Bot, User, Mic, MicOff, Sparkles, Zap, ShieldCheck } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  toolTraces?: any[];
  timestamp: string;
}

interface AskFairPriceChatProps {
  language: string;
  initialQuery?: string;
}

export const AskFairPriceChat: React.FC<AskFairPriceChatProps> = ({ language, initialQuery }) => {
  const t = getTranslation(language);
  const [query, setQuery] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        id: '1',
        sender: 'bot',
        text: `🙏 **${t.heroTitle}**! ${t.chatSubTitle}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    if (initialQuery) {
      handleSendQuery(initialQuery);
    }
  }, [initialQuery, language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendQuery = async (textToSend?: string) => {
    const activeText = textToSend || query;
    if (!activeText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: activeText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setQuery('');
    setLoading(true);

    try {
      const res = await postChatQuery(activeText, language);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: res.answer,
        toolTraces: res.tool_traces,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "I'm having trouble retrieving live AGMARKNET market data right now. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : language === 'te' ? 'te-IN' : language === 'bn' ? 'bn-IN' : 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleSendQuery(transcript);
    };

    recognition.start();
  };

  const samplePrompts = [
    "Is ₹80/kg tomato in Azadpur fair today?",
    "Why are onion prices surging in Lasalgaon?",
    "Compare Tur Dal prices in Mumbai vs Chennai",
    "What happens if arrivals fall 20% in Lasalgaon?"
  ];

  return (
    <div className="glass-card rounded-3xl border border-purple-200/80 p-6 flex flex-col h-[680px] shadow-lg">
      
      {/* Chat Title Header */}
      <div className="flex items-center justify-between pb-4 border-b border-purple-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md">
            🤖
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-display font-black text-lg text-purple-950">{t.askChat}</h3>
              <span className="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                Grounded Claude AI
              </span>
            </div>
            <p className="text-xs text-purple-800 font-medium">{t.chatSubTitle}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs text-purple-900 font-bold">AGMARKNET Tool Engine</span>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="flex items-center space-x-2 my-3 overflow-x-auto pb-1 text-xs">
        <Sparkles className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
        <span className="font-bold text-purple-900 flex-shrink-0">Try asking:</span>
        {samplePrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendQuery(prompt)}
            className="bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold px-3 py-1 rounded-xl border border-purple-200 whitespace-nowrap transition-all"
          >
            "{prompt}"
          </button>
        ))}
      </div>

      {/* Messages Thread Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 my-2 font-sans">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex items-start space-x-2.5 max-w-3xl ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shadow-sm flex-shrink-0 ${
                msg.sender === 'user' ? 'bg-purple-800 text-white' : 'bg-gradient-to-tr from-purple-700 to-indigo-600 text-white'
              }`}>
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Bubble */}
              <div className={`p-4 rounded-3xl text-xs space-y-2 leading-relaxed ${
                msg.sender === 'user'
                  ? 'purple-gradient-btn text-white font-medium rounded-tr-none'
                  : 'bg-purple-50/90 text-purple-950 border border-purple-200 rounded-tl-none shadow-sm'
              }`}>
                
                <div className="whitespace-pre-line font-normal">
                  {msg.text}
                </div>

                {/* Tool Traces Badge */}
                {msg.toolTraces && msg.toolTraces.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-purple-200/60 text-[10px] text-purple-800 space-y-1">
                    <span className="font-black uppercase tracking-wider text-purple-950 flex items-center space-x-1">
                      <ShieldCheck className="w-3 h-3 text-teal-600" />
                      <span>Executed Grounded Tools:</span>
                    </span>
                    {msg.toolTraces.map((t, tIdx) => (
                      <div key={tIdx} className="bg-white/80 p-1.5 rounded-lg border border-purple-200 font-mono text-purple-950">
                        ⚡ <strong className="text-purple-700">{t.tool}</strong>: {JSON.stringify(t.input)}
                      </div>
                    ))}
                  </div>
                )}

                <div className={`text-[9px] text-right font-mono ${msg.sender === 'user' ? 'text-purple-200' : 'text-purple-600'}`}>
                  {msg.timestamp}
                </div>

              </div>

            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-purple-50 p-3 rounded-2xl border border-purple-200 flex items-center space-x-2 text-xs font-bold text-purple-800">
              <Bot className="w-4 h-4 text-purple-600 animate-spin" />
              <span>Querying AGMARKNET data engine & computing FPRI scores...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Query Input Box */}
      <div className="pt-3 border-t border-purple-100 flex items-center space-x-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
          placeholder="Ask anything (e.g. 'Is tomato price fair in Azadpur today?')..."
          className="flex-1 bg-white border-2 border-purple-200 rounded-2xl px-4 py-3 text-xs font-bold text-purple-950 focus:ring-2 focus:ring-purple-600 focus:outline-none placeholder-purple-400 shadow-sm"
        />

        <button
          onClick={startVoiceInput}
          className={`p-3 rounded-2xl border transition-all ${
            isListening
              ? 'bg-red-500 text-white animate-pulse border-red-600'
              : 'bg-purple-100 text-purple-900 border-purple-300 hover:bg-purple-200'
          }`}
          title="Speak query"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <button
          onClick={() => handleSendQuery()}
          disabled={loading || !query.trim()}
          className="purple-gradient-btn font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center space-x-2 shadow-lg disabled:opacity-50"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
