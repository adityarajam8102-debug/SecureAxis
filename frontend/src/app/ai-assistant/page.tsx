'use client';

import React, { useState, useRef, useEffect } from 'react';
import api from '../../services/api';
import { Shield, Bot, Send, User } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: 'ai', text: 'Initialize SecureAxis Intelligence Feed. I am your active security mentor. Ask me about CVE vulnerability details, payload generation, or secure mitigation architectures.' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || loading) return;

    const query = inputVal.trim();
    setMessages(prev => [...prev, { sender: 'user', text: query }]);
    setInputVal('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: query });
      setMessages(prev => [...prev, { sender: 'ai', text: res.data.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { sender: 'ai', text: '✗ Threat intelligence connection timed out. Re-check sandbox API states.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-bg-primary text-text-primary flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-border-glass bg-bg-secondary flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Bot className="w-6 h-6 text-neon-blue" />
          <span className="font-bold font-mono tracking-wider text-sm">AI CYBER ASSISTANT MENTOR</span>
        </div>
        <a href="/dashboard" className="text-sm hover:text-neon-blue transition-colors">Back to Dashboard</a>
      </header>

      {/* Messages thread */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 select-text">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((m, idx) => {
            const isAi = m.sender === 'ai';
            return (
              <div key={idx} className={`flex items-start gap-4 ${isAi ? '' : 'justify-end'}`}>
                {isAi && (
                  <div className="w-8 h-8 rounded bg-neon-blue/10 border border-neon-blue flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-neon-blue" />
                  </div>
                )}
                
                <div className={`p-4 rounded-lg text-xs leading-relaxed max-w-xl whitespace-pre-wrap ${
                  isAi ? 'glass-panel text-text-secondary bg-bg-secondary/40' : 'bg-neon-blue text-bg-primary font-semibold'
                }`}>
                  {m.text}
                </div>

                {!isAi && (
                  <div className="w-8 h-8 rounded bg-bg-tertiary flex items-center justify-center flex-shrink-0 border border-border-glass">
                    <User className="w-4 h-4 text-text-secondary" />
                  </div>
                )}
              </div>
            );
          })}
          {loading && (
            <div className="flex items-center gap-2 text-xxs font-mono text-neon-blue animate-pulse">
              <Bot className="w-4 h-4 animate-bounce" /> Querying intelligence database...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input panel */}
      <div className="border-t border-border-glass bg-bg-secondary p-4 flex-shrink-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="e.g. Explain Log4Shell vulnerability and provide an example exploit string..."
              className="flex-1 bg-bg-tertiary border border-border-glass rounded px-4 py-3 text-xs text-white focus:outline-none focus:border-neon-blue font-mono"
            />
            <button type="submit" disabled={loading} className="btn-cyber-primary px-6 rounded flex items-center justify-center gap-1">
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
