"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { database, Interview } from '@/lib/database';
import Header from '@/components/Header';
import { 
  ArrowLeft, 
  RotateCcw, 
  Loader2,
  AlertTriangle,
  Trophy,
  ThumbsUp
} from 'lucide-react';
import Link from 'next/link';
import confetti from 'canvas-confetti';

export default function PerformanceReportPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();

  const id = params?.id as string;

  const [interview, setInterview] = useState<Interview | null>(null);
  const [pageLoading, setPageLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // Fetch report data
  useEffect(() => {
    const loadReport = async () => {
      if (!id || !user) return;
      try {
        const item = await database.getInterviewById(id);
        if (!item) {
          router.push('/dashboard');
          return;
        }

        setInterview(item);

        // Run confetti if they passed with flying colors!
        if (item.status === 'completed' && item.overall_score && item.overall_score >= 70) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } catch (e) {
        console.error("Error loading interview report", e);
      } finally {
        setPageLoading(false);
      }
    };

    if (user && id) {
      loadReport();
    }
  }, [id, user, router]);

  if (pageLoading || !interview) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-slate-500 text-sm font-medium">Generating performance report...</p>
        </div>
      </div>
    );
  }

  const isEvaluationComplete = (item: Interview | null): boolean => {
    if (!item) return false;
    if (item.status !== 'completed') return false;
    if (typeof item.overall_score !== 'number') return false;
    if (!item.overall_grade) return false;
    if (!item.assessment_summary) return false;
    if (!item.scores) return false;
    if (typeof item.scores.technical !== 'number') return false;
    if (typeof item.scores.problem_solving !== 'number') return false;
    if (typeof item.scores.communication !== 'number') return false;
    if (typeof item.scores.code_quality !== 'number') return false;
    if (typeof item.scores.system_thinking !== 'number') return false;
    return true;
  };

  if (!isEvaluationComplete(interview)) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="h-16 w-16 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center text-rose-600 mb-6 shadow-sm">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold font-heading text-slate-900 mb-3">
            Evaluation Incomplete
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed mb-8">
            This interview session has not been fully evaluated yet, or some performance metrics are missing. Please complete the interview first.
          </p>
          <Link
            href="/dashboard"
            className="w-full inline-flex justify-center items-center rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.98] transition-all text-sm"
          >
            Return to Dashboard
          </Link>
        </main>
      </div>
    );
  }

  // Calculate SVG circle variables
  const score = interview.overall_score!;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  // Determine dynamic colors & feedback
  const getScoreTheme = (val: number) => {
    if (val >= 75) {
      return {
        text: 'text-emerald-600',
        bg: 'bg-emerald-50/50',
        border: 'border-emerald-100',
        stroke: '#10b981', // emerald-500
        icon: Trophy,
        gradeColor: 'text-emerald-500 bg-emerald-50 border border-emerald-100'
      };
    } else if (val >= 50) {
      return {
        text: 'text-orange-600',
        bg: 'bg-orange-50/50',
        border: 'border-orange-100',
        stroke: '#f97316', // orange-500
        icon: ThumbsUp,
        gradeColor: 'text-orange-500 bg-orange-50 border border-orange-100'
      };
    } else {
      return {
        text: 'text-rose-600',
        bg: 'bg-rose-50/50',
        border: 'border-rose-100',
        stroke: '#ef4444', // rose-500
        icon: AlertTriangle,
        gradeColor: 'text-rose-500 bg-rose-50 border border-rose-100'
      };
    }
  };

  const theme = getScoreTheme(score);
  const grade = interview.overall_grade!;

  const categoryScores = [
    { name: 'Technical', val: interview.scores!.technical },
    { name: 'Problem Solving', val: interview.scores!.problem_solving },
    { name: 'Communication', val: interview.scores!.communication },
    { name: 'Code Quality', val: interview.scores!.code_quality },
    { name: 'System Thinking', val: interview.scores!.system_thinking }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 pb-16">
      <Header />

      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Navigation / Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-wider mb-3"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
              <span>Back to Dashboard</span>
            </Link>

            <span className="block text-xs font-bold tracking-widest text-indigo-600 uppercase font-heading">
              Performance Report
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1 mb-1 font-heading">
              {interview.domain} Interview
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm">
              {interview.experience_level} Level • {new Date(interview.created_at).toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/mock-interview/configure"
              className="inline-flex justify-center items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.98] transition-all text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>New Interview</span>
            </Link>
          </div>
        </div>

        {/* Content Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Circular Grade Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm flex flex-col items-center justify-center min-h-[360px] text-center">
            
            {/* SVG Circular Progress Meter */}
            <div className="relative mb-6">
              <svg className="w-48 h-48 transform -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  className="stroke-slate-100 fill-transparent"
                  strokeWidth="10"
                />
                {/* Colored Progress Ring */}
                <circle
                  cx="96"
                  cy="96"
                  r={radius}
                  className="fill-transparent transition-all duration-1000 ease-out"
                  stroke={theme.stroke}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                />
              </svg>

              {/* Centered Score text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold text-slate-800 font-heading">
                  {score}
                </span>
                <span className="text-xs text-slate-400 font-semibold uppercase mt-0.5 tracking-wider">
                  out of 100
                </span>
              </div>
            </div>

            {/* Letter Grade Representation */}
            <div>
              <h2 className={`text-5xl font-extrabold font-heading mb-1 ${theme.text}`}>
                {grade}
              </h2>
              <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">
                Overall Grade
              </p>
            </div>

          </div>

          {/* Right Column: Detailed Analysis & Categories (span-2) */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            
            {/* Assessment Summary Paragraph */}
            <div className="mb-8">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 font-heading">
                Assessment Summary
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {interview.assessment_summary}
              </p>
            </div>

            {/* Category breakdown blocks grid */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 font-heading">
                Performance Categories
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {categoryScores.map((cat, idx) => {
                  const catTheme = getScoreTheme(cat.val);
                  return (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-2xl border ${catTheme.border} ${catTheme.bg} flex flex-col justify-between min-h-[92px]`}
                    >
                      <h4 className="text-xs font-semibold text-slate-500 tracking-tight">
                        {cat.name}
                      </h4>
                      <div className="flex items-baseline gap-1 mt-2">
                        <span className={`text-2xl font-extrabold font-heading ${catTheme.text}`}>
                          {cat.val}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">/100</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
