'use client';

import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { Shield, Loader } from 'lucide-react';

export default function VerifyPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [mockToken, setMockToken] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Read query parameters
    const params = new URLSearchParams(window.location.search);
    setEmail(params.get('email') || '');
    setMockToken(params.get('mock') || '');
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      await api.post('/auth/verify-email', { email, token });
      setFeedbackMsg('✓ Core credentials verified. Redirecting to login gate...');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Verification failed. Re-check code token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-6 relative">
      <div className="absolute inset-0 cyber-grid-bg opacity-30"></div>
      
      <div className="glass-panel w-full max-w-md p-8 rounded-xl relative z-10 text-center">
        <div className="flex items-center justify-center gap-2 text-2xl font-bold tracking-wider font-mono mb-6">
          <Shield className="w-8 h-8 text-neon-blue" />
          SECURE<span className="text-neon-blue">AXIS</span>
        </div>
        
        <h2 className="text-lg font-bold font-mono uppercase text-text-secondary mb-2">Email Verification</h2>
        <p className="text-xs text-text-muted mb-6">
          Input the security authorization code sent to <span className="text-text-secondary">{email}</span>.
        </p>

        {mockToken && (
          <div className="bg-neon-blue/10 border border-neon-blue text-neon-blue p-3 rounded text-xs font-mono mb-6">
            [Dev Log Override] Simulated Mail Dispatch code: <strong>{mockToken}</strong>
          </div>
        )}

        {errorMsg && (
          <div className="bg-neon-pink/10 border border-neon-pink text-neon-pink p-3 rounded text-xs font-mono mb-6">
            Error: {errorMsg}
          </div>
        )}

        {feedbackMsg && (
          <div className="bg-neon-green/10 border border-neon-green text-neon-green p-3 rounded text-xs font-mono mb-6">
            {feedbackMsg}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="e.g. 123456"
              className="w-48 text-center text-xl tracking-widest bg-bg-tertiary border border-border-glass rounded px-4 py-3 text-white focus:outline-none focus:border-neon-blue font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-cyber-primary py-3 rounded text-sm font-bold flex items-center justify-center gap-2"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Verify Access Credentials'}
          </button>
        </form>
      </div>
    </div>
  );
}
