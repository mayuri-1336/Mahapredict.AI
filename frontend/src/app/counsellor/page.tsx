'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Bot, Send, Sparkles, AlertCircle, FileText, CheckSquare, 
  HelpCircle, RefreshCw, User, Terminal
} from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

export default function AICounsellorPage() {
  const { user, apiUrl } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: `👋 Hello! I am your **AI CAP Rounds Counselor**. I am here to help you navigate the Maharashtra engineering college admissions process.

Here is what you can ask me:
- 📊 "Suggest colleges for **97.8 percentile** in OPEN category"
- 🔄 "Explain the **Betterment vs. Freeze** options in CAP rounds"
- 🎓 "What are the rules and income limits for **TFWS**?"
- 📂 "Which **documents** do I need for physical verification?"
- ⚔️ "Compare **COEP Pune vs VJTI Mumbai**"

Feel free to ask your specific query!`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    'Suggest colleges for 95 percentile',
    'Explain Betterment vs Freeze',
    'What is TFWS seat scheme?',
    'Mandatory document checklist'
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: textToSend }]);
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          userProfile: user || {},
          history: messages.map(m => ({ role: m.sender === 'bot' ? 'assistant' : 'user', content: m.text }))
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessages(prev => [...prev, { sender: 'bot', text: data.message }]);
        if (data.suggestions) {
          setSuggestions(data.suggestions);
        }
      } else {
        setMessages(prev => [...prev, { sender: 'bot', text: '⚠️ Sorry, I encountered an error connecting to my counseling module. Please try again.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: '⚠️ Connection lost. Ensure the API backend server is active.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (s: string) => {
    handleSendMessage(s);
  };

  // Render markdown helper (bold, lists, tables in text)
  const renderMessageText = (text: string) => {
    // Very lightweight custom parser to support basic bold, blockquotes, and tables
    const lines = text.split('\n');
    return lines.map((line, i) => {
      let content: React.ReactNode = line;

      // Handle blockquote
      if (line.startsWith('> ')) {
        return (
          <blockquote key={i} className="border-l-4 border-purple-500 bg-purple-500/5 px-3 py-1.5 my-1.5 rounded-r text-[11px] text-slate-300">
            {line.slice(2)}
          </blockquote>
        );
      }

      // Handle Headings
      if (line.startsWith('### ')) {
        return <h4 key={i} className="text-xs font-extrabold text-white mt-3 mb-1 light:text-slate-800">{line.slice(4)}</h4>;
      }
      if (line.startsWith('#### ')) {
        return <h5 key={i} className="text-[11px] font-bold text-purple-400 mt-2 mb-1">{line.slice(5)}</h5>;
      }

      // Handle table rows (like in the comparison output)
      if (line.startsWith('|') && line.endsWith('|')) {
        const cells = line.split('|').map(c => c.trim()).filter(c => c !== '');
        if (line.includes('---')) return null; // Skip header divider
        
        // Check if header row (based on context, let's treat first row as bold)
        const isHeader = i === 0 || lines[i - 1]?.includes('---');
        return (
          <div key={i} className={`grid grid-cols-${cells.length} gap-2 py-1 px-2 border-b border-white/5 text-[10px] ${
            isHeader ? 'font-bold bg-white/5 text-purple-300' : 'text-slate-400 light:text-slate-600'
          }`}>
            {cells.map((cell, cIdx) => <span key={cIdx} className="truncate">{cell}</span>)}
          </div>
        );
      }

      // Handle List items
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const itemText = line.trim().slice(2);
        return (
          <li key={i} className="list-disc ml-4 py-0.5 text-xs text-slate-300 light:text-slate-600">
            {parseInlineStyling(itemText)}
          </li>
        );
      }

      // Handle numbered list
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        return (
          <div key={i} className="flex gap-1.5 py-0.5 text-xs text-slate-300 light:text-slate-600 ml-2">
            <span className="font-bold text-purple-400">{numMatch[1]}.</span>
            <span>{parseInlineStyling(numMatch[2])}</span>
          </div>
        );
      }

      return (
        <p key={i} className="text-xs leading-relaxed text-slate-300 light:text-slate-700 min-h-[16px]">
          {parseInlineStyling(line)}
        </p>
      );
    });
  };

  const parseInlineStyling = (text: string) => {
    // Regex for bold (**text**) and highlights (*text*)
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-extrabold text-white light:text-slate-800">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={index} className="text-purple-400 font-semibold">{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-100px)] flex flex-col justify-between">
      
      {/* Title */}
      <div className="mb-4">
        <h1 className="text-xl font-bold text-white light:text-slate-900 flex items-center gap-2">
          <Bot className="h-5.5 w-5.5 text-purple-400 animate-float-1" />
          <span>AI Admissions Assistant</span>
          <span className="text-[9px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">BETA</span>
        </h1>
        <p className="text-[11px] text-slate-500">Ask admission doubts, request mock option forms, or analyze betterment status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-grow overflow-hidden">
        
        {/* Left Side: Counseling Guidelines Guide */}
        <div className="hidden lg:block lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-5 space-y-5 overflow-y-auto max-h-[80vh]">
          
          <div>
            <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <FileText className="h-4 w-4" /> CAP Round Checklist
            </h3>
            <div className="space-y-2 text-[10px] text-slate-400 light:text-slate-600">
              <div className="flex gap-2">
                <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>**Auto-Freeze**: Preference #1 is auto-locked. MUST report to institute.</span>
              </div>
              <div className="flex gap-2">
                <CheckSquare className="h-4 w-4 text-purple-400 shrink-0" />
                <span>**Betterment**: Pay ₹1,000 seat acceptance, participate in Round 2.</span>
              </div>
              <div className="flex gap-2">
                <CheckSquare className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>**TFWS Quota**: 100% Tuition Waiver, family income &lt; 8L/annum.</span>
              </div>
            </div>
          </div>

          <hr className="border-white/5 light:border-slate-100" />

          <div>
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4" /> FAQ Helpers
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Click any of the quick suggestions chips inside the chat interface to query the admissions logic immediately.
            </p>
          </div>

        </div>

        {/* Right Side: Chat Window */}
        <div className="lg:col-span-3 flex flex-col h-full rounded-2xl border border-white/5 bg-slate-900/10 light:bg-white light:border-slate-200 overflow-hidden">
          
          {/* Messages Feed */}
          <div className="flex-grow p-4 space-y-4 overflow-y-auto max-h-[58vh]">
            {messages.map((msg, i) => {
              const isBot = msg.sender === 'bot';
              return (
                <div 
                  key={i} 
                  className={`flex gap-3 max-w-[85%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                >
                  {/* Avatar icon */}
                  <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-xs font-extrabold ${
                    isBot 
                      ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20' 
                      : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                  }`}>
                    {isBot ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>

                  {/* Bubble text */}
                  <div className={`rounded-2xl p-4 text-xs space-y-2 border ${
                    isBot 
                      ? 'bg-slate-900/50 border-white/5 text-slate-300 light:bg-slate-50 light:border-slate-200' 
                      : 'bg-purple-600 border-purple-500 text-white'
                  }`}>
                    {renderMessageText(msg.text)}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-3 mr-auto max-w-[85%]">
                <div className="h-8 w-8 rounded-full shrink-0 bg-purple-500/15 text-purple-400 border border-purple-500/20 flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl p-4 border border-white/5 bg-slate-900/50 flex items-center gap-1.5 light:bg-slate-50 light:border-slate-200">
                  <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions Chips */}
          {suggestions.length > 0 && (
            <div className="px-4 py-2 flex flex-wrap gap-2 border-t border-white/5 bg-slate-950/20 light:border-slate-100 overflow-x-auto whitespace-nowrap">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(s)}
                  className="rounded-full border border-purple-500/25 bg-purple-500/5 px-3 py-1 text-[10px] font-bold text-purple-300 hover:bg-purple-500/10 hover:text-white transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Text Input Panel */}
          <div className="p-3 border-t border-white/5 bg-slate-950/40 light:bg-slate-50 light:border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder="Ask about betterment options, document listings, or TFWS percentiles..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage(inputText);
              }}
              disabled={loading}
              className="flex-grow text-xs rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 disabled:opacity-50 light:border-slate-200 light:bg-white light:text-slate-800"
            />
            <button
              onClick={() => handleSendMessage(inputText)}
              disabled={loading || !inputText.trim()}
              className="rounded-xl bg-purple-600 px-4 text-xs font-bold text-white shadow-md hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
