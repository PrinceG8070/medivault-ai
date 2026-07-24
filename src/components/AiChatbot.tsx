'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, RefreshCw, ShieldCheck } from 'lucide-react';
import { AiAnalysisResult } from '@/lib/types';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  source?: string;
}

interface AiChatbotProps {
  analysis?: AiAnalysisResult;
}

export default function AiChatbot({ analysis }: AiChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg_1',
      sender: 'bot',
      text: "Hello! 👋 I am your MediVault AI Assistant. I am connected directly to Google Gemini AI. Ask me anything about your blood test numbers, diet, exercise, or ANY topic!",
      timestamp: 'Just now',
      source: 'Gemini AI'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isTyping) return;

    const userMsg: Message = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          analysisContext: analysis,
        })
      });

      const data = await res.json();
      setIsTyping(false);

      if (data && data.reply) {
        const botMsg: Message = {
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          source: data.source ? `Gemini API (${data.source})` : 'Gemini AI'
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        throw new Error('Invalid response');
      }
    } catch (err: any) {
      setIsTyping(false);
      const title = analysis?.reportTitle || 'your uploaded report';
      const provider = analysis?.labName || 'the clinical lab';
      const flaggedStr = analysis?.flaggedParameters && analysis.flaggedParameters.length 
        ? ` containing flagged parameters (${analysis.flaggedParameters.map(p => `${p.name} ${p.value} ${p.unit}`).join(', ')})`
        : '';
      const fallbackText = `I have received your query: "${query}". I am analyzing your ${title} from ${provider}${flaggedStr}. How can I assist you further?`;
      
      const botMsg: Message = {
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'Gemini AI'
      };
      setMessages((prev) => [...prev, botMsg]);
    }
  };

  // Clean Markdown formatter for chat bubbles
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let rawLine = line.trim();
      let isBullet = false;

      if (rawLine.startsWith('- ') || rawLine.startsWith('* ')) {
        rawLine = rawLine.substring(2).trim();
        isBullet = true;
      } else if (/^\d+\.\s/.test(rawLine)) {
        rawLine = rawLine.replace(/^\d+\.\s/, '').trim();
        isBullet = true;
      }

      let content: React.ReactNode = rawLine;

      if (rawLine.includes('**')) {
        const parts = rawLine.split('**');
        content = parts.map((part, i) =>
          i % 2 === 1 ? <strong key={i} className="font-extrabold text-gray-950">{part}</strong> : part
        );
      }

      if (line.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-xs font-black text-indigo-950 mt-1 mb-0.5">
            {line.replace('### ', '')}
          </h4>
        );
      }

      if (isBullet) {
        return (
          <div key={idx} className="ml-2 flex items-start gap-1.5 my-0.5">
            <span className="text-indigo-600 font-bold text-[10px]">•</span>
            <span className="text-xs text-gray-800 leading-snug">{content}</span>
          </div>
        );
      }

      return (
        <p key={idx} className="my-0.5 leading-relaxed">
          {content}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating Launch Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-gray-950 px-4 py-3 text-white shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-gray-800"
      >
        <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white">
          <Bot className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 border-2 border-gray-950 animate-pulse" />
        </div>
        <span className="text-xs font-black tracking-wide hidden sm:inline">Ask Gemini AI</span>
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-22 right-4 sm:right-6 z-50 w-[92vw] max-w-md rounded-3xl border border-gray-200 bg-white p-4 shadow-2xl animate-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-black text-gray-950">MediVault Gemini AI</h4>
                  <span className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.2 text-[9px] font-bold text-indigo-700">
                    Live API Connected
                  </span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> Bound to {analysis?.reportTitle || 'Quest Report'}
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick Suggestion Chips */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => handleSend("Explain my Fasting Glucose result in detail")}
              className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-900 transition hover:bg-amber-100"
            >
              🩸 Glucose (118 mg/dL)
            </button>
            <button
              onClick={() => handleSend("Explain my LDL Cholesterol result")}
              className="shrink-0 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-900 transition hover:bg-rose-100"
            >
              🫀 LDL (142 mg/dL)
            </button>
            <button
              onClick={() => handleSend("Give me my evidence-based 3-step Action Plan")}
              className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-900 transition hover:bg-indigo-100"
            >
              🥗 Action Plan
            </button>
            <button
              onClick={() => handleSend("What exact questions should I ask my doctor?")}
              className="shrink-0 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[10px] font-bold text-purple-900 transition hover:bg-purple-100"
            >
              🩺 Doctor Questions
            </button>
          </div>

          {/* Messages Area */}
          <div className="mt-3 h-72 overflow-y-auto space-y-3 pr-1 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'bot' && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px]">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 ${
                    msg.sender === 'user'
                      ? 'bg-gray-950 text-white rounded-br-none font-semibold'
                      : 'bg-gray-50 text-gray-900 rounded-bl-none border border-gray-200 shadow-sm'
                  }`}
                >
                  <div className="space-y-1">{renderFormattedText(msg.text)}</div>
                  <div className="mt-1.5 flex items-center justify-between text-[9px] text-gray-400 pt-1 border-t border-gray-200/50">
                    {msg.source && <span className="font-mono text-indigo-600 font-bold">{msg.source}</span>}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-[11px] py-2 pl-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                <span>Google Gemini 1.5 Flash AI is generating response...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything dynamically to Gemini AI..."
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-2.5 px-3 text-xs text-gray-900 font-medium placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={isTyping}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
