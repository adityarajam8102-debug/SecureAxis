'use client';

import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Shield, BookOpen } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  xpReward: number;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    api.get('/courses')
      .then(res => setCourses(res.data))
      .catch(console.error);
  }, []);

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

      {/* Main Grid */}
      <main className="max-w-6xl mx-auto px-6 py-12 flex-1 w-full">
        <h1 className="text-3xl font-bold font-mono tracking-tight mb-4 flex items-center gap-2">
          <BookOpen className="w-8 h-8 text-neon-blue" />
          INTERACTIVE COURSES
        </h1>
        <p className="text-sm text-text-secondary mb-10">Select a course to start your structured ethical learning modules.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map(course => (
            <div key={course.id} className="glass-panel p-6 rounded-xl flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xxs font-bold uppercase tracking-widest text-neon-blue px-2 py-0.5 rounded border border-neon-blue">{course.difficulty}</span>
                  <span className="text-xs font-bold text-neon-green font-mono">+{course.xpReward} XP</span>
                </div>
                <h3 className="text-lg font-bold font-mono mb-3 leading-snug">{course.title}</h3>
                <p className="text-sm text-text-secondary mb-6 leading-relaxed">{course.description}</p>
              </div>
              
              <a href={`/courses/${course.id}`} className="btn-cyber-primary py-3 rounded text-center text-xs font-bold block">
                Initialize Course Track
              </a>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
