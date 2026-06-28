'use client';

import React, { useState } from 'react';
import { useAuthStore } from '../store/auth';
import { ArrowRight, Terminal, Award, Bot, Shield, Check, X, Mail } from 'lucide-react';

export default function LandingPage() {
  const user = useAuthStore((state) => state.user);
  const [email, setEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const handleSubscribeNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setNewsletterMsg('✓ Secure connection established. Email synced to intelligence feeds.');
      setEmail('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary overflow-x-hidden">
      {/* Navbar Section */}
      <header className="sticky top-0 z-50 bg-bg-primary/80 backdrop-blur-md border-b border-border-glass">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2 text-xl font-bold tracking-wider font-mono">
            <div className="w-6 h-6 bg-gradient-to-br from-neon-blue to-neon-purple clip-path-hex" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}></div>
            SECURE<span className="text-neon-blue">AXIS</span>
          </a>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
            <a href="#why" className="hover:text-neon-blue transition-colors">Why SecureAxis</a>
            <a href="#pricing" className="hover:text-neon-blue transition-colors">Pricing</a>
            <a href="#newsletter" className="hover:text-neon-blue transition-colors">Intelligence Briefings</a>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-neon-green font-mono font-bold">{user.xp} XP</span>
                <a href="/dashboard" className="btn-cyber-primary px-4 py-2 rounded text-sm font-bold">Dashboard</a>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <a href="/login" className="text-text-secondary hover:text-neon-blue text-sm transition-colors">Login</a>
                <a href="/register" className="btn-cyber-primary px-4 py-2 rounded text-sm font-bold">Register</a>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-24 md:py-32 flex items-center justify-center border-b border-border-glass">
        <div className="absolute inset-0 cyber-grid-bg opacity-40"></div>
        <div className="absolute inset-0 bg-radial-gradient"></div>
        
        <div className="relative max-w-4xl mx-auto px-6 text-center z-10">
          <div className="inline-flex items-center gap-2 bg-neon-blue/10 border border-neon-blue px-4 py-1.5 rounded-full mb-8">
            <span className="text-xs font-bold tracking-widest text-neon-blue uppercase">Enterprise-Grade Learning v1.0</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 font-mono leading-tight">
            MASTER CYBERSECURITY<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">THROUGH DIRECT ACTION</span>
          </h1>

          <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
            Practice offensive exploits, verify server defenses, and capture targets inside sandboxed command environments built for professional operators.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="/register" className="btn-cyber-primary px-8 py-3.5 rounded text-base font-bold flex items-center justify-center gap-2">
              Launch Cadet Enrollment <ArrowRight className="w-5 h-5" />
            </a>
            <a href="#why" className="btn-cyber-secondary px-8 py-3.5 rounded text-base font-semibold flex items-center justify-center">
              Explore Core Syllabus
            </a>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-3xl mx-auto">
            <div className="glass-panel p-6 rounded-lg text-center">
              <h3 className="text-3xl font-bold font-mono text-neon-blue mb-1">24,500+</h3>
              <p className="text-sm text-text-secondary">Registered Cadets</p>
            </div>
            <div className="glass-panel p-6 rounded-lg text-center">
              <h3 className="text-3xl font-bold font-mono text-neon-green mb-1">1.2M+</h3>
              <p className="text-sm text-text-secondary">Flags Captured</p>
            </div>
            <div className="glass-panel p-6 rounded-lg text-center">
              <h3 className="text-3xl font-bold font-mono text-neon-purple mb-1">98%</h3>
              <p className="text-sm text-text-secondary">Placement Success</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Learn Section */}
      <section id="why" className="py-24 max-w-7xl mx-auto px-6 border-b border-border-glass">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-mono tracking-tight mb-4">TRAIN WITH THE ADVANCED CORE</h2>
          <p className="text-text-secondary max-w-xl mx-auto text-base">We throw out traditional boring textbooks. You learn through hands-on virtual consoles.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-8 rounded-xl flex flex-col items-start">
            <div className="w-12 h-12 bg-neon-blue/10 rounded-lg flex items-center justify-center mb-6">
              <Terminal className="w-6 h-6 text-neon-blue" />
            </div>
            <h3 className="text-xl font-bold font-mono mb-3">Live Browser Terminal</h3>
            <p className="text-text-secondary text-sm leading-relaxed">Spawn fully functional Linux sandboxes and capture flags in real-time from a simple shell widget interface.</p>
          </div>
          
          <div className="glass-panel p-8 rounded-xl flex flex-col items-start">
            <div className="w-12 h-12 bg-neon-green/10 rounded-lg flex items-center justify-center mb-6">
              <Award className="w-6 h-6 text-neon-green" />
            </div>
            <h3 className="text-xl font-bold font-mono mb-3">Gamified Progression</h3>
            <p className="text-text-secondary text-sm leading-relaxed">Earn Gold Coins and experience values. Redeem coins at our terminal shops to unlock profile badges or hint sheets.</p>
          </div>

          <div className="glass-panel p-8 rounded-xl flex flex-col items-start">
            <div className="w-12 h-12 bg-neon-purple/10 rounded-lg flex items-center justify-center mb-6">
              <Bot className="w-6 h-6 text-neon-purple" />
            </div>
            <h3 className="text-xl font-bold font-mono mb-3">AI Hacking Assistant</h3>
            <p className="text-text-secondary text-sm leading-relaxed">Stuck on a CTF or compiling payloads? Query our security mentor module for real-time code reviews and shell guides.</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-6 border-b border-border-glass">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-mono mb-4">ACCESS SUBSCRIPTION TIER</h2>
          <p className="text-text-secondary max-w-xl mx-auto text-base">Select your enrollment package. Start free, scale as your targets demand.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-8 rounded-xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold font-mono text-text-muted mb-2">CADET</h3>
              <h4 className="text-4xl font-bold font-mono mb-6">$0 <span className="text-sm font-normal text-text-muted">/ mo</span></h4>
              <ul className="space-y-4 mb-8 text-sm text-text-secondary">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Standard Hacking Roadmaps</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> 10+ Simulated Web Security Labs</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Community Access</li>
                <li className="flex items-center gap-2 opacity-40"><X className="w-4 h-4 text-neon-pink" /> Web VNC Kali Containers</li>
                <li className="flex items-center gap-2 opacity-40"><X className="w-4 h-4 text-neon-pink" /> 24/7 AI Mentor Assistant</li>
              </ul>
            </div>
            <a href="/register" className="btn-cyber-secondary py-2.5 rounded text-sm font-semibold text-center block">Register Free Account</a>
          </div>

          <div className="glass-panel p-8 rounded-xl border-neon-blue shadow-blue flex flex-col justify-between relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-neon-blue text-bg-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Most Popular</div>
            <div>
              <h3 className="text-lg font-bold font-mono text-neon-blue mb-2">OPERATOR</h3>
              <h4 className="text-4xl font-bold font-mono mb-6">$29 <span className="text-sm font-normal text-text-secondary">/ mo</span></h4>
              <ul className="space-y-4 mb-8 text-sm text-text-secondary">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> All 30 Learning Roadmaps</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Spawn Web VMs (Kali, Parrot)</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Full Interactive Tools Panel</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Unlimited AI Cyber Assistant</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Career ATS Resume Optimizer</li>
              </ul>
            </div>
            <a href="/register" className="btn-cyber-primary py-2.5 rounded text-sm font-bold text-center block">Upgrade to Operator</a>
          </div>

          <div className="glass-panel p-8 rounded-xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold font-mono text-neon-purple mb-2">ENTERPRISE</h3>
              <h4 className="text-4xl font-bold font-mono mb-6">Custom <span className="text-sm font-normal text-text-muted">/ quote</span></h4>
              <ul className="space-y-4 mb-8 text-sm text-text-secondary">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Team Progress Admin Panel</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Private Sandbox Clusters</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Custom Lab Builder API</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-green" /> Dedicated Discord Mentor Channel</li>
              </ul>
            </div>
            <a href="mailto:enterprise@secureaxis.io" className="btn-cyber-secondary py-2.5 rounded text-sm font-semibold text-center block">Contact Sales Team</a>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section id="newsletter" className="py-24 bg-bg-secondary border-b border-border-glass">
        <div className="max-w-xl mx-auto px-6 text-center">
          <div className="w-12 h-12 bg-neon-purple/10 rounded-lg flex items-center justify-center mb-6 mx-auto">
            <Mail className="w-6 h-6 text-neon-purple" />
          </div>
          
          <h3 className="text-2xl font-bold font-mono mb-3 uppercase tracking-wider">Threat Intelligence Feed</h3>
          <p className="text-sm text-text-secondary mb-8">Receive weekly zero-day analyses, CTF walkthrough briefs, and vulnerability patching guidelines directly in your terminal mailbox.</p>
          
          <form onSubmit={handleSubscribeNewsletter} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@secureaxis.io"
              className="flex-1 bg-bg-primary border border-border-glass rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-blue"
            />
            <button type="submit" className="btn-cyber-primary px-6 rounded text-sm font-bold">Subscribe</button>
          </form>

          {newsletterMsg && (
            <p className="text-xs font-semibold text-neon-green mt-4 font-mono">{newsletterMsg}</p>
          )}
        </div>
      </section>

      {/* Footer Section */}
      <footer className="py-12 bg-bg-primary text-center text-text-muted text-xs border-t border-border-glass mt-auto">
        <div className="max-w-7xl mx-auto px-6">
          <p className="mb-2">© 2026 SecureAxis Cybersecurity. Built for professional operators. All rights reserved.</p>
          <p>WARNING: All lab containers and virtual host environments exist strictly for ethical learning, authorized pentesting training, and defenses simulation research.</p>
        </div>
      </footer>
    </div>
  );
}
