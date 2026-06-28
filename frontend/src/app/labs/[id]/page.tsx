'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import api from '../../../services/api';
import { useAuthStore } from '../../../store/auth';
import { Shield, ChevronRight, Terminal as TermIcon, Play, LogOut, CheckCircle, HelpCircle } from 'lucide-react';

interface Lab {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  objectives: string[];
  hints: string[];
  walkthrough: string;
  dockerImage: string;
}

export default function LabWorkspacePage() {
  const { id } = useParams();
  const { user, updateUserStats } = useAuthStore();
  const [lab, setLab] = useState<Lab | null>(null);
  
  // Instance state
  const [deploying, setDeploying] = useState(false);
  const [activeInstance, setActiveInstance] = useState<any>(null);
  
  // Submissions state
  const [submittedFlag, setSubmittedFlag] = useState('');
  const [flagFeedback, setFlagFeedback] = useState('');
  
  // Interactive Simulators variables
  const [termBuffer, setTermBuffer] = useState<string[]>([
    'SecureAxis Transient Terminal Shell v1.0',
    'Type "help" to list available sandbox utilities.',
    ''
  ]);
  const [termInput, setTermInput] = useState('');
  const termEndRef = useRef<HTMLDivElement | null>(null);

  // SQLi Simulator
  const [sqliUser, setSqliUser] = useState('');
  const [sqliPass, setSqliPass] = useState('');
  const [sqliFeedback, setSqliFeedback] = useState('');

  // XSS Simulator
  const [xssInput, setXssInput] = useState('');
  const [xssComments, setXssComments] = useState<string[]>([]);

  // JWT Simulator
  const [jwtInput, setJwtInput] = useState('');
  const [jwtFeedback, setJwtFeedback] = useState('');

  useEffect(() => {
    // Fetch lab configurations details
    api.get(`/labs/${id}`)
      .then(res => setLab(res.data))
      .catch(console.error);
  }, [id]);

  useEffect(() => {
    // Scroll terminal buffer to end
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termBuffer]);

  if (!lab) return <div className="text-center p-20 font-mono text-neon-blue">Mounting cyber sandbox...</div>;

  const handleDeploy = async () => {
    setDeploying(true);
    try {
      const res = await api.post(`/labs/${id}/instance`);
      setActiveInstance(res.data.instance);
      
      // Auto populate terminal
      setTermBuffer(prev => [
        ...prev,
        `[System] Initializing target: ${lab.dockerImage}`,
        `[System] Container dynamic IP bound: ${res.data.instance.instanceIp}`,
        `[System] Terminal SSH link active.`,
        ''
      ]);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Deploy failed');
    } finally {
      setDeploying(false);
    }
  };

  const handleSubmitFlag = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlagFeedback('');
    try {
      const res = await api.post(`/labs/${id}/submit`, { flag: submittedFlag });
      if (res.data.isCorrect) {
        setFlagFeedback(`✓ ${res.data.message}`);
        if (res.data.stats) {
          updateUserStats(res.data.stats.xp, res.data.stats.level, res.data.stats.coins);
        }
      } else {
        setFlagFeedback(`✗ ${res.data.message}`);
      }
    } catch (e: any) {
      setFlagFeedback(e.response?.data?.error || 'Flag submission failed');
    }
  };

  // Terminal commands interpreter
  const handleTermCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termInput.trim()) return;

    const input = termInput.trim();
    const parts = input.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    
    let logs = [`agent@secureaxis:~$ ${input}`];

    if (cmd === 'help') {
      logs.push(
        'Supported utilities:',
        '  ls           List folder components',
        '  cat <file>   Print target file content representation',
        '  nmap <ip>    Scan target port services',
        '  clear        Reset terminal buffer screen',
        '  help         Print instructions list'
      );
    } else if (cmd === 'clear') {
      setTermBuffer([]);
      setTermInput('');
      return;
    } else if (cmd === 'ls') {
      logs.push('readme.txt  .secret_flag.txt');
    } else if (cmd === 'cat') {
      const file = parts[1];
      if (file === 'readme.txt') {
        logs.push('Welcome to SecureAxis. The system flag is hidden inside .secret_flag.txt in this folder.');
      } else if (file === '.secret_flag.txt') {
        logs.push('SECUREAXIS{L1NUX_M4ST3R_88}');
      } else {
        logs.push(`cat: ${file || 'file'}: No such file or directory`);
      }
    } else if (cmd === 'nmap') {
      const ip = parts[1];
      if (!ip) {
        logs.push('Usage: nmap <target-ip-address>');
      } else {
        logs.push(
          `Starting Nmap scan against ${ip}...`,
          'PORT     STATE SERVICE',
          '22/tcp   open  ssh',
          '80/tcp   open  http',
          '8888/tcp open  flag-secret',
          '',
          'Scan completed. Flag: SECUREAXIS{NMAP_SC4N_D0NE_90}'
        );
      }
    } else {
      logs.push(`bash: ${cmd}: command not found`);
    }

    logs.push('');
    setTermBuffer(prev => [...prev, ...logs]);
    setTermInput('');
  };

  // SQLi Form trigger
  const handleSqliSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSqliFeedback('');
    try {
      const res = await api.post('/labs/simulate/sqli', { query: sqliUser });
      setSqliFeedback(res.data.message + (res.data.flag ? ` Flag: ${res.data.flag}` : ''));
    } catch (e: any) {
      setSqliFeedback(e.response?.data?.error || 'Simulation error');
    }
  };

  // XSS comments trigger
  const handleXssSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!xssInput.trim()) return;
    try {
      const res = await api.post('/labs/simulate/xss', { payload: xssInput });
      setXssComments(prev => [...prev, xssInput]);
      if (res.data.flag) {
        alert(`${res.data.message}\nFlag: ${res.data.flag}`);
      }
      setXssInput('');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Simulation error');
    }
  };

  // JWT cookie trigger
  const handleJwtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJwtFeedback('');
    try {
      const res = await api.post('/labs/simulate/jwt', { token: jwtInput });
      setJwtFeedback(res.data.message + (res.data.flag ? ` Flag: ${res.data.flag}` : ''));
    } catch (e: any) {
      setJwtFeedback(e.response?.data?.error || 'Simulation error');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-bg-primary text-text-primary overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-border-glass bg-bg-secondary flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Shield className="w-5 h-5 text-neon-blue" />
          <span className="font-bold font-mono tracking-wider text-sm">{lab.title.toUpperCase()}</span>
          <span className="text-xxs font-bold text-neon-purple border border-neon-purple px-2 py-0.5 rounded">{lab.difficulty}</span>
        </div>
        <a href="/labs" className="btn-cyber-secondary px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1">
          <LogOut className="w-3.5 h-3.5" /> Return to Labs
        </a>
      </header>

      {/* Split pane layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Objective instructions */}
        <div className="w-96 border-r border-border-glass bg-bg-secondary p-6 overflow-y-auto flex-shrink-0 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold font-mono text-neon-blue uppercase mb-3 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> Lab Objectives
              </h3>
              <ul className="space-y-2">
                {lab.objectives.map((obj, oIdx) => (
                  <li key={oIdx} className="text-xs text-text-secondary flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-neon-blue mt-1.5 flex-shrink-0"></span>
                    {obj}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border-glass pt-4">
              <h3 className="text-sm font-bold font-mono text-neon-green uppercase mb-2 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" /> Walkthrough
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">{lab.walkthrough}</p>
            </div>
            
            <div className="border-t border-border-glass pt-4">
              <h3 className="text-xs font-bold text-text-muted uppercase mb-1">Hints</h3>
              <p className="text-xxs text-text-muted leading-relaxed">{lab.hints.join(' ')}</p>
            </div>
          </div>

          {/* Flags submitter */}
          <div className="border-t border-border-glass pt-6 mt-6">
            <h4 className="text-xs font-bold text-neon-pink uppercase tracking-wider mb-2">Capture the Flag</h4>
            <form onSubmit={handleSubmitFlag} className="flex gap-2">
              <input
                type="text"
                required
                value={submittedFlag}
                onChange={(e) => setSubmittedFlag(e.target.value)}
                placeholder="SECUREAXIS{...}"
                className="flex-1 bg-bg-tertiary border border-border-glass rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-blue font-mono"
              />
              <button type="submit" className="btn-cyber-primary px-4 py-2 rounded text-xs font-bold">Submit</button>
            </form>
            {flagFeedback && (
              <p className="text-xs font-semibold mt-3 font-mono text-neon-blue">{flagFeedback}</p>
            )}
          </div>
        </div>

        {/* Right Side: Virtual Screen / Simulators */}
        <div className="flex-1 bg-black relative flex flex-col overflow-hidden">
          {!activeInstance ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-bg-primary/95 z-20">
              <TermIcon className="w-16 h-16 text-text-muted mb-4 animate-pulse" />
              <h3 className="text-lg font-bold font-mono uppercase tracking-wider mb-2">Sandbox Isolated Environment</h3>
              <p className="text-xs text-text-secondary max-w-sm mb-6 leading-relaxed">Spawn a dynamic Docker target container to execute active scans, inject SQL clauses, or intercept session cookies.</p>
              <button
                disabled={deploying}
                onClick={handleDeploy}
                className="btn-cyber-primary px-6 py-3 rounded text-xs font-bold flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" /> {deploying ? 'Booting Server Node...' : 'Spawn Sandbox Instance'}
              </button>
            </div>
          ) : null}

          {/* Terminal Console */}
          {lab.dockerImage.includes('linux-basics') || lab.dockerImage.includes('nmap-port') ? (
            <div className="flex-1 flex flex-col h-full bg-black text-neon-green font-mono p-5 text-sm overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-1 mb-4 select-text">
                {termBuffer.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
                <div ref={termEndRef} />
              </div>
              <form onSubmit={handleTermCommand} className="flex items-center border-t border-white/10 pt-3 flex-shrink-0">
                <span className="text-neon-blue mr-2 flex-shrink-0 font-bold">agent@secureaxis:~$</span>
                <input
                  type="text"
                  value={termInput}
                  onChange={(e) => setTermInput(e.target.value)}
                  placeholder="Type commands... (ls, cat, nmap, help)"
                  className="flex-1 bg-transparent border-none outline-none text-white focus:ring-0"
                />
              </form>
            </div>
          ) : null}

          {/* SQLi simulator dashboard */}
          {lab.dockerImage.includes('sqli-login') ? (
            <div className="flex-1 flex items-center justify-center bg-bg-primary/40 p-10">
              <div className="glass-panel w-full max-w-sm p-8 rounded-xl bg-bg-secondary">
                <h3 className="text-base font-bold font-mono text-center uppercase tracking-wider mb-6">Database Login Portal</h3>
                <form onSubmit={handleSqliSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xxs font-bold text-text-muted uppercase mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={sqliUser}
                      onChange={(e) => setSqliUser(e.target.value)}
                      placeholder="admin' OR '1'='1"
                      className="w-full bg-bg-tertiary border border-border-glass rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-neon-blue font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xxs font-bold text-text-muted uppercase mb-1">Password</label>
                    <input
                      type="password"
                      value={sqliPass}
                      onChange={(e) => setSqliPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-bg-tertiary border border-border-glass rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-neon-blue"
                    />
                  </div>
                  <button type="submit" className="w-full btn-cyber-primary py-2.5 rounded text-xs font-bold">Authenticate</button>
                </form>
                {sqliFeedback && (
                  <p className="text-xs font-semibold text-center text-neon-pink mt-4 font-mono">{sqliFeedback}</p>
                )}
              </div>
            </div>
          ) : null}

          {/* XSS simulator guestbook */}
          {lab.dockerImage.includes('xss-cookie') ? (
            <div className="flex-1 flex items-center justify-center bg-bg-primary/40 p-10">
              <div className="glass-panel w-full max-w-md p-6 rounded-xl bg-bg-secondary">
                <h3 className="text-base font-bold font-mono uppercase tracking-wider mb-4">Guestbook Messages</h3>
                
                <div className="bg-bg-primary border border-border-glass rounded p-4 h-48 overflow-y-auto mb-4 space-y-2">
                  {xssComments.length === 0 ? (
                    <p className="text-xs text-text-muted text-center mt-12">No messages posted yet.</p>
                  ) : null}
                  {xssComments.map((c, idx) => (
                    <div key={idx} className="text-xs border-b border-border-glass/40 pb-2">
                      <span className="text-neon-blue font-bold">Operator:</span> <span className="text-text-secondary">{c}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleXssSubmit} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={xssInput}
                    onChange={(e) => setXssInput(e.target.value)}
                    placeholder="<script>alert(1)</script>"
                    className="flex-1 bg-bg-tertiary border border-border-glass rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-neon-blue font-mono"
                  />
                  <button type="submit" className="btn-cyber-primary px-4 py-2 rounded text-xs font-bold">Post</button>
                </form>
              </div>
            </div>
          ) : null}

          {/* JWT none alg sandbox */}
          {lab.dockerImage.includes('jwt-token') ? (
            <div className="flex-1 flex items-center justify-center bg-bg-primary/40 p-10">
              <div className="glass-panel w-full max-w-md p-6 rounded-xl bg-bg-secondary">
                <h3 className="text-base font-bold font-mono uppercase tracking-wider mb-2">JWT signature validation console</h3>
                <p className="text-xxs text-text-secondary mb-4">Re-encode token header/payload, set <code>role = admin</code>, strip signature checks.</p>
                
                <form onSubmit={handleJwtSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xxs font-bold text-text-muted uppercase mb-1">Authorization Token header.payload.signature</label>
                    <textarea
                      required
                      value={jwtInput}
                      onChange={(e) => setJwtInput(e.target.value)}
                      rows={3}
                      className="w-full bg-bg-tertiary border border-border-glass rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-blue font-mono"
                    ></textarea>
                  </div>
                  <button type="submit" className="w-full btn-cyber-primary py-2.5 rounded text-xs font-bold">Verify Session Access</button>
                </form>
                {jwtFeedback && (
                  <p className="text-xs font-semibold text-center text-neon-blue mt-4 font-mono">{jwtFeedback}</p>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
