'use client';

import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Shield, ChevronRight } from 'lucide-react';

interface RoadmapData {
  title: string;
  phases: {
    name: string;
    checkpoints: string[];
  }[];
}

type RoadmapsList = Record<string, RoadmapData>;

export default function RoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState<RoadmapsList | null>(null);
  const [activeKey, setActiveKey] = useState<string>('ethical-hacking');

  useEffect(() => {
    api.get('/roadmaps')
      .then(res => {
        setRoadmaps(res.data);
      })
      .catch(console.error);
  }, []);

  if (!roadmaps) return <div className="text-center p-20 font-mono text-neon-blue">Loading visual maps...</div>;

  const currentRoadmap = roadmaps[activeKey] || roadmaps[Object.keys(roadmaps)[0]];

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

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-12 flex-1 w-full">
        <h1 className="text-3xl font-bold font-mono tracking-tight mb-4">CYBERSECURITY ROADMAPS</h1>
        <p className="text-sm text-text-secondary mb-10">Select your operations discipline and master skills node-by-node.</p>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-border-glass mb-8 overflow-x-auto pb-2">
          {Object.keys(roadmaps).map(key => (
            <button
              key={key}
              onClick={() => setActiveKey(key)}
              className={`pb-3 text-sm font-semibold tracking-wider font-mono border-b-2 transition-all ${
                activeKey === key ? 'border-neon-blue text-neon-blue' : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              {roadmaps[key].title.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Timelines nodes flow chart */}
        <div className="relative pl-8 space-y-12">
          {/* Vertical line indicator */}
          <div className="absolute left-[7px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-neon-blue to-neon-purple"></div>

          {currentRoadmap.phases.map((phase, idx) => (
            <div key={idx} className="relative">
              {/* Timeline circle node */}
              <div className="absolute -left-[32px] top-1.5 w-[18px] h-[18px] rounded-full bg-neon-blue border-4 border-bg-primary shadow-blue"></div>
              
              <h3 className="text-lg font-bold font-mono text-neon-blue mb-6 flex items-center gap-2 uppercase">
                {phase.name}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {phase.checkpoints.map((pt, pIdx) => (
                  <div key={pIdx} className="glass-panel p-5 rounded-lg bg-bg-tertiary/20 border-border-glass">
                    <h4 className="font-bold text-sm mb-2 font-mono flex items-center justify-between">
                      {pt}
                      <ChevronRight className="w-4 h-4 text-text-muted" />
                    </h4>
                    <p className="text-xs text-text-secondary leading-relaxed">Verification checkpoint requirements detailed.</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
