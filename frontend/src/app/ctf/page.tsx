'use client';

import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Shield, Trophy, Flag, CheckCircle } from 'lucide-react';

interface Challenge {
  id: string;
  title: string;
  category: string;
  points: number;
  description: string;
  hints: string[];
}

export default function CtfArenaPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [flagInput, setFlagInput] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    // Fetch CTF challenges list
    api.get('/ctf/challenges')
      .then(res => setChallenges(res.data))
      .catch(console.error);
  }, []);

  const handleSubmitFlag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChallenge) return;
    setFeedback('');
    try {
      const res = await api.post('/ctf/submit', {
        challengeId: activeChallenge.id,
        flag: flagInput
      });
      if (res.data.success) {
        setFeedback(`✓ ${res.data.message}`);
        setFlagInput('');
      } else {
        setFeedback(`✗ ${res.data.message}`);
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.error || 'Flag submission failed');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
      {/* Header */}
      <header className="border-b border-border-glass bg-bg-secondary/90 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/dashboard" className="flex items-center gap-2 text-xl font-bold tracking-wider font-mono">
            <Shield className="w-6 h-6 text-neon-blue" />
            SECURE<span className="text-neon-blue">AXIS</span>
          </a>
          <a href="/dashboard" className="text-sm hover:text-neon-blue transition-colors">Back to Dashboard</a>
        </div>
      </header>

      {/* Grid container */}
      <main className="max-w-7xl mx-auto px-6 py-10 flex-1 w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Arena Challenges list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-xl">
            <h2 className="text-xl font-bold font-mono text-neon-pink uppercase mb-6 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-neon-pink" />
              Active Jeopardy CTFs
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {challenges.map(c => (
                <div
                  key={c.id}
                  onClick={() => {
                    setActiveChallenge(c);
                    setFeedback('');
                    setFlagInput('');
                  }}
                  className={`border rounded-lg p-5 cursor-pointer bg-bg-tertiary/10 transition-all ${
                    activeChallenge?.id === c.id ? 'border-neon-pink' : 'border-border-glass hover:border-text-secondary'
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xxs font-bold uppercase tracking-wider text-text-muted">{c.category}</span>
                    <span className="text-xs font-bold font-mono text-neon-green">+{c.points} pts</span>
                  </div>
                  <h4 className="font-bold font-mono text-sm">{c.title}</h4>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic scoreboard placeholder */}
          <div className="glass-panel p-6 rounded-xl">
            <h3 className="text-sm font-bold font-mono tracking-wider text-text-secondary uppercase mb-4">Operations Scoreboard</h3>
            <table className="w-full text-left text-xs text-text-secondary">
              <thead>
                <tr className="border-b border-border-glass pb-2 text-text-muted font-bold font-mono">
                  <th>RANK</th>
                  <th>AGENT CALL SIGN</th>
                  <th>XP SCORES</th>
                  <th>FLAGS RESOLVED</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border-glass/40 py-2">
                  <td className="text-neon-pink font-bold">1</td>
                  <td>Agent_Kevlar</td>
                  <td className="font-mono text-white">4,250 XP</td>
                  <td>28 targets</td>
                </tr>
                <tr className="border-b border-border-glass/40 py-2">
                  <td className="text-neon-blue font-bold">2</td>
                  <td>Net_Spectre</td>
                  <td className="font-mono text-white">3,900 XP</td>
                  <td>24 targets</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Challenge Details */}
        <div className="glass-panel p-6 rounded-xl self-start space-y-6">
          {activeChallenge ? (
            <div>
              <span className="text-xxs font-bold uppercase tracking-widest text-neon-pink px-2.5 py-0.5 rounded border border-neon-pink mb-4 inline-block">{activeChallenge.category}</span>
              <h3 className="text-lg font-bold font-mono text-white mb-4 uppercase">{activeChallenge.title}</h3>
              <p className="text-xs text-text-secondary leading-relaxed mb-6 whitespace-pre-wrap">{activeChallenge.description}</p>
              
              <div className="border-t border-border-glass pt-4 mb-6">
                <span className="block text-xxs font-bold text-text-muted uppercase mb-1">Hints</span>
                <p className="text-xxs text-text-muted">{activeChallenge.hints.join(' ')}</p>
              </div>

              <form onSubmit={handleSubmitFlag} className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={flagInput}
                    onChange={(e) => setFlagInput(e.target.value)}
                    placeholder="SECUREAXIS{...}"
                    className="flex-1 bg-bg-tertiary border border-border-glass rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-blue font-mono"
                  />
                  <button type="submit" className="btn-cyber-primary px-4 py-2 rounded text-xs font-bold flex items-center gap-1">
                    <Flag className="w-3.5 h-3.5" /> Submit
                  </button>
                </div>
              </form>
              
              {feedback && (
                <p className="text-xs font-semibold mt-4 font-mono text-neon-blue">{feedback}</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-text-muted text-center py-20">Select an active jeopardy challenge to view target parameters and submit flags.</p>
          )}
        </div>
      </main>
    </div>
  );
}
