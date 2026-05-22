"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { database } from '@/lib/database';
import Header from '@/components/Header';
import { 
  Keyboard, 
  Mic, 
  Tv, 
  Play, 
  Loader2,
  Terminal,
  Server,
  Layout,
  Database,
  Cpu,
  UserCheck
} from 'lucide-react';

export default function ConfigureInterviewPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Selection states
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<string>('');
  
  const [isInitializing, setIsInitializing] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const domains = [
    {
      id: 'dsa',
      title: 'Data Structures & Algorithms',
      subtitle: 'Arrays, Trees, Graphs, DP, Sorting',
      icon: Terminal,
      color: 'text-blue-500 bg-blue-50'
    },
    {
      id: 'system_design',
      title: 'System Design',
      subtitle: 'Scalability, Databases, Architecture',
      icon: Server,
      color: 'text-indigo-500 bg-indigo-50'
    },
    {
      id: 'frontend',
      title: 'Frontend Development',
      subtitle: 'JavaScript, React, CSS, Web APIs',
      icon: Layout,
      color: 'text-amber-500 bg-amber-50'
    },
    {
      id: 'backend',
      title: 'Backend Development',
      subtitle: 'APIs, Databases, Microservices',
      icon: Database,
      color: 'text-emerald-500 bg-emerald-50'
    },
    {
      id: 'ml',
      title: 'Machine Learning',
      subtitle: 'ML fundamentals, model design',
      icon: Cpu,
      color: 'text-purple-500 bg-purple-50'
    },
    {
      id: 'behavioral',
      title: 'Behavioral / HR',
      subtitle: 'STAR method, leadership, culture fit',
      icon: UserCheck,
      color: 'text-rose-500 bg-rose-50'
    }
  ];

  const levels = [
    { id: 'entry', title: 'Entry Level', subtitle: '0–2 years experience' },
    { id: 'mid', title: 'Mid Level', subtitle: '2–5 years experience' },
    { id: 'senior', title: 'Senior Level', subtitle: '5+ years experience' }
  ];

  const modes = [
    { id: 'text', title: 'Text Only', subtitle: 'Type your answers', icon: Keyboard },
    { id: 'voice', title: 'Voice Only', subtitle: 'Speak your answers', icon: Mic },
    { id: 'both', title: 'Text + Voice', subtitle: 'Use both modes', icon: Tv }
  ];

  const handleStart = async () => {
    if (!user || !selectedDomain || !selectedLevel || !selectedMode) return;
    
    setIsInitializing(true);
    try {
      const domainObj = domains.find(d => d.id === selectedDomain);
      const levelObj = levels.find(l => l.id === selectedLevel);
      const modeObj = modes.find(m => m.id === selectedMode);

      const interview = await database.createInterview(
        user.id,
        domainObj?.title || selectedDomain,
        levelObj?.title || selectedLevel,
        modeObj?.title || selectedMode
      );

      // Redirect to the active interview page
      router.push(`/mock-interview/${interview.id}`);
    } catch (e) {
      console.error("Failed to start interview session", e);
      setIsInitializing(false);
    }
  };

  const isFormValid = selectedDomain && selectedLevel && selectedMode;

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-slate-500 text-sm font-medium">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-16">
      <Header />

      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Title Section */}
        <div className="mb-10">
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase font-heading">
            Mock Interview
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1 mb-2 font-heading">
            Configure Interview
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
            Set up your AI-powered interview session.
          </p>
        </div>

        {/* Section 1: Domain */}
        <section className="mb-10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 font-heading">
            1. Select Domain
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {domains.map((d) => {
              const isSelected = selectedDomain === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setSelectedDomain(d.id)}
                  className={`flex items-start text-left gap-4 p-5 rounded-2xl border transition-all duration-200 outline-none focus:ring-1 focus:ring-indigo-600 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/20 shadow-sm shadow-indigo-600/5'
                      : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm'
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl shrink-0 flex items-center justify-center ${d.color} shadow-sm`}>
                    <d.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 tracking-tight font-heading">
                      {d.title}
                    </h4>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                      {d.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Experience Level */}
        <section className="mb-10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 font-heading">
            2. Experience Level
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {levels.map((l) => {
              const isSelected = selectedLevel === l.id;
              return (
                <button
                  key={l.id}
                  onClick={() => setSelectedLevel(l.id)}
                  className={`flex flex-col text-left p-5 rounded-2xl border transition-all duration-200 outline-none focus:ring-1 focus:ring-indigo-600 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/20 shadow-sm shadow-indigo-600/5'
                      : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm'
                  }`}
                >
                  <h4 className="text-sm font-bold text-slate-800 tracking-tight font-heading">
                    {l.title}
                  </h4>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                    {l.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Answer Mode */}
        <section className="mb-12">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 font-heading">
            3. Answer Mode
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {modes.map((m) => {
              const isSelected = selectedMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMode(m.id)}
                  className={`flex items-start text-left gap-4 p-5 rounded-2xl border transition-all duration-200 outline-none focus:ring-1 focus:ring-indigo-600 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/20 shadow-sm shadow-indigo-600/5'
                      : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm'
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
                    isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-50 text-slate-400'
                  }`}>
                    <m.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 tracking-tight font-heading">
                      {m.title}
                    </h4>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                      {m.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Action Button */}
        <div className="flex justify-center md:justify-start">
          <button
            onClick={handleStart}
            disabled={!isFormValid || isInitializing}
            className="w-full md:w-auto flex justify-center items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold py-4 px-12 shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.98] transition-all disabled:shadow-none"
          >
            {isInitializing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Initializing Interview...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Start Interview</span>
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
