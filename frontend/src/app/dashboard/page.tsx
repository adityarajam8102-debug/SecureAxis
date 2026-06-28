'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/auth';
import api from '../../services/api';
import { Shield, BookOpen, Zap, Award, ShoppingBag, FileText, Trash2 } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  xpReward: number;
}

interface Note {
  id: number;
  title: string;
  content: string;
}

export default function DashboardPage() {
  const { user, updateUserStats, clearAuth } = useAuthStore();
  const [courses, setCourses] = useState<Course[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    // Fetch courses catalog
    api.get('/courses')
      .then(res => setCourses(res.data))
      .catch(console.error);

    // Fetch saved notes from localStorage
    const savedNotes = JSON.parse(localStorage.getItem('secureaxis_notes') || '[]');
    setNotes(savedNotes);
  }, [user]);

  if (!user) return null;

  const handleSaveNote = () => {
    if (!noteTitle || !noteContent) return;
    const newNote = { id: Date.now(), title: noteTitle, content: noteContent };
    const updated = [...notes, newNote];
    setNotes(updated);
    localStorage.setItem('secureaxis_notes', JSON.stringify(updated));
    setNoteTitle('');
    setNoteContent('');
  };

  const handleDeleteNote = (id: number) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    localStorage.setItem('secureaxis_notes', JSON.stringify(updated));
  };

  const buyStoreBadge = (badgeName: string, cost: number) => {
    setFeedback('');
    if (user.coins < cost) {
      setFeedback('✗ Insufficient coins balance. Complete exercises to earn gold!');
      return;
    }
    updateUserStats(user.xp, user.level, user.coins - cost);
    setFeedback(`✓ Badge "${badgeName}" purchased successfully!`);
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAuth();
      window.location.href = '/';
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
          <div className="flex items-center gap-6">
            <span className="text-neon-pink font-mono">🪙 {user.coins}</span>
            <span className="text-neon-green font-mono">{user.xp} XP</span>
            <span className="text-sm font-semibold">{user.name.toUpperCase()}</span>
            <button onClick={handleLogout} className="text-xs text-text-secondary hover:text-neon-pink transition-colors">Logout</button>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-6 py-10 flex-1 w-full">
        {/* Banner */}
        <div className="glass-panel p-8 rounded-xl flex flex-wrap justify-between items-center gap-6 mb-8 border-neon-blue shadow-blue">
          <div>
            <h1 className="text-2xl font-bold font-mono tracking-tight mb-2">WELCOME BACK, <span className="text-neon-blue">{user.name.toUpperCase()}</span></h1>
            <p className="text-sm text-text-secondary">Core operations status: <span className="text-neon-green font-semibold">ONLINE</span> • Clearance Level: <span className="text-neon-purple font-bold">OPERATOR</span></p>
          </div>
          <div className="flex gap-8 text-center">
            <div>
              <span className="block text-xs uppercase tracking-wider text-text-muted mb-1">Level</span>
              <span className="text-2xl font-bold font-mono text-neon-purple">{user.level}</span>
            </div>
            <div>
              <span className="block text-xs uppercase tracking-wider text-text-muted mb-1">Streak</span>
              <span className="text-2xl font-bold font-mono text-neon-pink">🔥 1 Day</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Enrolled tracks */}
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-panel p-6 rounded-xl">
              <h3 className="text-lg font-bold font-mono mb-6 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-neon-blue" />
                ACADEMIC TRAINING TRACKS
              </h3>
              
              <div className="space-y-4">
                {courses.map(course => (
                  <div key={course.id} className="border border-border-glass rounded-lg p-5 flex flex-wrap justify-between items-center gap-4 bg-bg-tertiary/20">
                    <div>
                      <h4 className="font-bold font-mono mb-1">{course.title}</h4>
                      <p className="text-xs text-text-secondary mb-3">Difficulty: {course.difficulty} • Reward: +{course.xpReward} XP</p>
                      <div className="w-48 h-1.5 bg-bg-primary rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-neon-blue to-neon-purple" style={{ width: '0%' }}></div>
                      </div>
                    </div>
                    <a href={`/courses/${course.id}`} className="btn-cyber-primary px-4 py-2 rounded text-xs font-bold">Resume Training</a>
                  </div>
                ))}
              </div>
            </div>

            {/* Note Depository */}
            <div className="glass-panel p-6 rounded-xl">
              <h3 className="text-lg font-bold font-mono mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5 text-neon-blue" />
                SECURE NOTES DEPOSITORY
              </h3>
              
              <div className="space-y-4 mb-6">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note Title (e.g. Nmap commands)"
                  className="w-full bg-bg-tertiary border border-border-glass rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-blue"
                />
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Paste payloads code snippets or handbook files..."
                  rows={4}
                  className="w-full bg-bg-tertiary border border-border-glass rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-blue"
                ></textarea>
                <button onClick={handleSaveNote} className="btn-cyber-primary px-6 py-2.5 rounded text-xs font-bold">Save Note</button>
              </div>

              <div className="space-y-3">
                {notes.map(note => (
                  <div key={note.id} className="border border-border-glass rounded-lg p-4 bg-bg-primary/40 flex justify-between items-start gap-4">
                    <div>
                      <h5 className="font-bold text-neon-blue mb-1 font-mono">{note.title}</h5>
                      <p className="text-xs text-text-secondary whitespace-pre-wrap">{note.content}</p>
                    </div>
                    <button onClick={() => handleDeleteNote(note.id)} className="text-text-muted hover:text-neon-pink transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-8">
            <div className="glass-panel p-6 rounded-xl">
              <h3 className="text-lg font-bold font-mono mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-neon-green" />
                DAILY ASSESSMENTS
              </h3>
              <div className="border border-border-glass rounded-lg p-4 bg-bg-tertiary/20">
                <h4 className="text-xs font-bold text-neon-blue uppercase mb-2">Daily Knowledge Check</h4>
                <p className="text-sm text-text-secondary mb-4">What parameter bypasses SQL Authentication concatenations?</p>
                <div className="space-y-2">
                  <button className="w-full text-left text-xs bg-bg-primary hover:bg-neon-blue/10 border border-border-glass hover:border-neon-blue p-2.5 rounded text-text-secondary transition-colors" onClick={() => alert('Incorrect! Try OR statement logic.')}>1. admin';--</button>
                  <button className="w-full text-left text-xs bg-bg-primary hover:bg-neon-blue/10 border border-border-glass hover:border-neon-blue p-2.5 rounded text-text-secondary transition-colors" onClick={() => {
                    updateUserStats(user.xp + 15, user.level, user.coins + 5);
                    alert('Correct! +15 XP & +5 Gold Coins.');
                  }}>2. admin' OR '1'='1</button>
                </div>
              </div>
            </div>

            {/* Shop item list */}
            <div className="glass-panel p-6 rounded-xl">
              <h3 className="text-lg font-bold font-mono mb-6 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-neon-pink" />
                GOLD OUTPOST
              </h3>
              
              <div className="space-y-4">
                <div className="border border-border-glass rounded-lg p-4 flex justify-between items-center gap-4 bg-bg-tertiary/10">
                  <div>
                    <span className="font-bold text-sm block">"Master Infiltrator" Badge</span>
                    <span className="text-xxs text-text-muted">Unlocks premium custom icon.</span>
                  </div>
                  <button onClick={() => buyStoreBadge('Master Infiltrator', 50)} className="btn-cyber-primary px-3 py-1.5 rounded text-xs font-bold">🪙 50</button>
                </div>
                <div className="border border-border-glass rounded-lg p-4 flex justify-between items-center gap-4 bg-bg-tertiary/10">
                  <div>
                    <span className="font-bold text-sm block">"Active Defender" Badge</span>
                    <span className="text-xxs text-text-muted">Unlocks defender metrics badge.</span>
                  </div>
                  <button onClick={() => buyStoreBadge('Active Defender', 75)} className="btn-cyber-primary px-3 py-1.5 rounded text-xs font-bold">🪙 75</button>
                </div>
              </div>
              {feedback && (
                <p className="text-xs font-semibold text-center text-neon-blue mt-4 font-mono">{feedback}</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
