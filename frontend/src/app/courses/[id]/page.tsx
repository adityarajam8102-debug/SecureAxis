'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '../../../services/api';
import { useAuthStore } from '../../../store/auth';
import { Shield, CheckCircle, Book, HelpCircle, FileText, Download } from 'lucide-react';

interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctOption: number;
  explanation: string | null;
}

interface Flashcard {
  id: string;
  front: string;
  back: string;
}

interface Lesson {
  id: string;
  title: string;
  contentHtml: string;
  videoUrl: string | null;
  pdfUrl: string | null;
  quizzes: Quiz[];
  flashcards: Flashcard[];
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface CourseData {
  course: {
    id: string;
    title: string;
    description: string;
    difficulty: string;
    modules: Module[];
  };
  enrollment: {
    completedLessons: string[];
    progressPercent: number;
  } | null;
}

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user, updateUserStats } = useAuthStore();
  const [data, setData] = useState<CourseData | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeTab, setActiveTab] = useState<'quiz' | 'flash' | 'notes'>('quiz');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState('');
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [completedList, setCompletedList] = useState<string[]>([]);

  useEffect(() => {
    // Fetch course modules and lessons details
    api.get(`/courses/${id}`)
      .then(res => {
        setData(res.data);
        setCompletedList(res.data.enrollment?.completedLessons || []);
        
        // Load first lesson initially
        if (res.data.course.modules.length > 0 && res.data.course.modules[0].lessons.length > 0) {
          setActiveLesson(res.data.course.modules[0].lessons[0]);
        }
      })
      .catch(console.error);
  }, [id]);

  if (!data || !activeLesson) return <div className="text-center p-20 font-mono text-neon-blue">Connecting course tracks...</div>;

  const handleEnroll = async () => {
    try {
      const res = await api.post(`/courses/${id}/enroll`);
      setData({ ...data, enrollment: res.data });
      setCompletedList([]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmitQuiz = async () => {
    if (selectedOption === null) return;
    setQuizFeedback('');
    try {
      // Validate with API complete payload trigger
      const res = await api.post(`/courses/${id}/lessons/${activeLesson.id}/complete`, {
        answerOptionIdx: selectedOption
      });
      setQuizFeedback('✓ Quiz verified. Correct! XP and Gold synced.');
      
      // Update local completed state list
      if (!completedList.includes(activeLesson.id)) {
        const updated = [...completedList, activeLesson.id];
        setCompletedList(updated);
      }
      
      // Update global user stats store
      const profile = res.data.profile;
      if (profile) {
        updateUserStats(profile.xp, profile.level, profile.coins);
      }
    } catch (err: any) {
      setQuizFeedback(err.response?.data?.error || '✗ Incorrect answer. Try again.');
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
          <div className="flex gap-4">
            <a href="/courses" className="text-sm hover:text-neon-blue transition-colors">Courses List</a>
            <a href="/dashboard" className="text-sm hover:text-neon-blue transition-colors">Dashboard</a>
          </div>
        </div>
      </header>

      {/* Main split dashboard pane */}
      <div className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side: Modules & Lessons navigators */}
        <div className="glass-panel p-5 rounded-xl self-start space-y-6">
          <div>
            <h2 className="font-bold font-mono text-neon-blue mb-2 text-base leading-snug">{data.course.title.toUpperCase()}</h2>
            <p className="text-xxs text-text-secondary">Difficulty: {data.course.difficulty}</p>
          </div>

          {!data.enrollment ? (
            <button onClick={handleEnroll} className="w-full btn-cyber-primary py-2.5 rounded text-xs font-bold">Enroll in Course</button>
          ) : (
            <div className="text-xs text-text-secondary bg-bg-primary/50 p-3 rounded border border-border-glass">
              <span className="block mb-2 font-mono">Syllabus Progress: {Math.round((completedList.length / (data.course.modules.flatMap(m => m.lessons).length || 1)) * 100)}%</span>
              <div className="w-full h-1 bg-bg-tertiary rounded-full overflow-hidden">
                <div className="h-full bg-neon-green" style={{ width: `${(completedList.length / (data.course.modules.flatMap(m => m.lessons).length || 1)) * 100}%` }}></div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {data.course.modules.map(mod => (
              <div key={mod.id}>
                <h4 className="text-xxs font-bold text-text-muted uppercase tracking-widest mb-2 border-b border-border-glass pb-1">{mod.title}</h4>
                <div className="space-y-1">
                  {mod.lessons.map(les => {
                    const isCompleted = completedList.includes(les.id);
                    const isActive = les.id === activeLesson.id;
                    return (
                      <button
                        key={les.id}
                        onClick={() => {
                          setActiveLesson(les);
                          setQuizFeedback('');
                          setSelectedOption(null);
                          setFlashcardIdx(0);
                          setFlashcardFlipped(false);
                        }}
                        className={`w-full text-left text-xs px-3 py-2 rounded flex items-center justify-between transition-colors ${
                          isActive
                            ? 'bg-neon-blue/10 text-neon-blue font-semibold border-l-2 border-neon-blue'
                            : 'hover:bg-bg-tertiary/20 text-text-secondary'
                        }`}
                      >
                        <span className="truncate">{les.title}</span>
                        {isCompleted && <CheckCircle className="w-3.5 h-3.5 text-neon-green flex-shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Primary Content Player */}
        <div className="lg:col-span-3 space-y-8">
          <div className="glass-panel p-8 rounded-xl">
            <h2 className="text-xl font-bold font-mono mb-6 border-b border-border-glass pb-4">{activeLesson.title.toUpperCase()}</h2>

            {/* Video Player */}
            {activeLesson.videoUrl && (
              <div className="aspect-video bg-black rounded-lg overflow-hidden border border-border-glass mb-8">
                <video controls className="w-full h-full" src={activeLesson.videoUrl}>
                  Video player not supported.
                </video>
              </div>
            )}

            {/* Content html body */}
            <div
              className="prose prose-invert max-w-none text-sm text-text-secondary leading-relaxed mb-8 space-y-4"
              dangerouslySetInnerHTML={{ __html: activeLesson.contentHtml }}
            ></div>

            {/* Tabs for interactive elements */}
            <div className="flex gap-4 border-b border-border-glass mb-6">
              <button
                onClick={() => setActiveTab('quiz')}
                className={`pb-2 text-xs font-bold tracking-wider uppercase border-b-2 transition-all ${
                  activeTab === 'quiz' ? 'border-neon-blue text-neon-blue' : 'border-transparent text-text-muted hover:text-text-secondary'
                }`}
              >
                Interactive Quiz
              </button>
              <button
                onClick={() => setActiveTab('flash')}
                className={`pb-2 text-xs font-bold tracking-wider uppercase border-b-2 transition-all ${
                  activeTab === 'flash' ? 'border-neon-blue text-neon-blue' : 'border-transparent text-text-muted hover:text-text-secondary'
                }`}
              >
                Flashcards
              </button>
              <button
                onClick={() => setActiveTab('notes')}
                className={`pb-2 text-xs font-bold tracking-wider uppercase border-b-2 transition-all ${
                  activeTab === 'notes' ? 'border-neon-blue text-neon-blue' : 'border-transparent text-text-muted hover:text-text-secondary'
                }`}
              >
                Cheat Sheet
              </button>
            </div>

            {/* Quiz Tab */}
            {activeTab === 'quiz' && (
              <div className="border border-border-glass rounded-lg p-6 bg-bg-tertiary/10">
                {activeLesson.quizzes.length > 0 ? (
                  <div>
                    <p className="font-bold text-sm mb-4 font-mono flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-neon-blue" />
                      {activeLesson.quizzes[0].question}
                    </p>
                    <div className="space-y-2 mb-6">
                      {activeLesson.quizzes[0].options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          onClick={() => setSelectedOption(oIdx)}
                          className={`w-full text-left text-xs p-3 rounded border transition-colors ${
                            selectedOption === oIdx
                              ? 'border-neon-blue bg-neon-blue/10 text-white'
                              : 'border-border-glass bg-bg-primary hover:border-text-secondary text-text-secondary'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {data.enrollment ? (
                      <button onClick={handleSubmitQuiz} className="btn-cyber-primary px-6 py-2.5 rounded text-xs font-bold">Submit Answer</button>
                    ) : (
                      <p className="text-xs text-neon-pink font-mono">Enroll in this course track to submit answers and earn XP/Coins.</p>
                    )}
                    {quizFeedback && (
                      <p className="text-xs font-semibold mt-4 font-mono text-neon-blue">{quizFeedback}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">No quizzes available for this lesson.</p>
                )}
              </div>
            )}

            {/* Flashcards Tab */}
            {activeTab === 'flash' && (
              <div className="border border-border-glass rounded-lg p-6 bg-bg-tertiary/10 text-center">
                {activeLesson.flashcards.length > 0 ? (
                  <div className="max-w-md mx-auto">
                    <div
                      onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                      className={`h-40 glass-panel rounded-lg flex flex-col items-center justify-center p-6 cursor-pointer border-2 transition-all ${
                        flashcardFlipped ? 'border-neon-green' : 'border-border-glass'
                      }`}
                    >
                      <span className="text-xxs text-text-muted uppercase tracking-widest mb-4">Click Card to Flip</span>
                      <h4 className="text-base font-bold font-mono">
                        {flashcardFlipped ? activeLesson.flashcards[flashcardIdx].back : activeLesson.flashcards[flashcardIdx].front}
                      </h4>
                    </div>
                    
                    <div className="flex justify-center gap-4 mt-6">
                      <button
                        onClick={() => {
                          setFlashcardIdx((flashcardIdx - 1 + activeLesson.flashcards.length) % activeLesson.flashcards.length);
                          setFlashcardFlipped(false);
                        }}
                        className="btn-cyber-secondary px-4 py-2 rounded text-xs font-semibold"
                      >
                        Prev
                      </button>
                      <button
                        onClick={() => {
                          setFlashcardIdx((flashcardIdx + 1) % activeLesson.flashcards.length);
                          setFlashcardFlipped(false);
                        }}
                        className="btn-cyber-secondary px-4 py-2 rounded text-xs font-semibold"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">No flashcards available for this lesson.</p>
                )}
              </div>
            )}

            {/* Reference Sheets */}
            {activeTab === 'notes' && (
              <div className="border border-border-glass rounded-lg p-6 bg-bg-tertiary/10 space-y-4">
                <h4 className="font-bold text-sm text-neon-blue font-mono flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Lesson Cheat Sheet Reference
                </h4>
                <pre className="bg-bg-primary border border-border-glass rounded p-4 text-xs text-neon-green font-mono whitespace-pre-wrap leading-relaxed">
- Core Vulnerability checks details
- Dynamic testing parameter injection: admin' OR '1'='1
- Secure coding mitigation rules: Bind inputs to parameterized prepared statements templates.
                </pre>
                <button className="btn-cyber-secondary px-4 py-2 rounded text-xs font-bold flex items-center gap-1" onClick={() => alert('Downloading PDF Notes...')}>
                  <Download className="w-3.5 h-3.5" /> Download PDF Handbooks
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
