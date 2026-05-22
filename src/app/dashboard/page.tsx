"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { database, Interview } from '@/lib/database';
import Header from '@/components/Header';
import { Video, Trophy, Target, Code, ArrowRight, BookOpen, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  // Stats calculation
  const [totalCount, setTotalCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [avgScore, setAvgScore] = useState(0);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // Fetch interviews
  useEffect(() => {
    const fetchStats = async () => {
      if (user) {
        try {
          const list = await database.getInterviews(user.id);
          setInterviews(list);
          
          setTotalCount(list.length);
          
          const completed = list.filter(i => i.status === 'completed');
          setCompletedCount(completed.length);
          
          if (completed.length > 0) {
            const sum = completed.reduce((acc, curr) => acc + (curr.overall_score || 0), 0);
            setAvgScore(Math.round(sum / completed.length));
          } else {
            setAvgScore(0);
          }
        } catch (e) {
          console.error("Failed to load interview history", e);
        } finally {
          setStatsLoading(false);
        }
      }
    };

    if (user) {
      fetchStats();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-slate-500 text-sm font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <Header />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Title Section */}
        <div className="mb-10">
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase font-heading">
            Dashboard
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-1 mb-2 font-heading">
            Ready to practice?
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
            Track your progress and prepare for your next big interview.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Card 1: Total Interviews */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Total Interviews
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2 font-heading">
                {statsLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
                ) : (
                  totalCount
                )}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm shadow-indigo-600/5">
              <Video className="h-5 w-5" />
            </div>
          </div>

          {/* Card 2: Completed */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Completed
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2 font-heading">
                {statsLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
                ) : (
                  completedCount
                )}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm shadow-emerald-600/5">
              <Trophy className="h-5 w-5" />
            </div>
          </div>

          {/* Card 3: Avg. Score */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Avg. Score
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2 font-heading">
                {statsLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
                ) : (
                  avgScore > 0 ? `${avgScore}` : '—'
                )}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-sm shadow-orange-600/5">
              <Target className="h-5 w-5" />
            </div>
          </div>

          {/* Card 4: Coding Problems */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Coding Problems
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2 font-heading">
                12
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shadow-sm shadow-purple-600/5">
              <Code className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Big Launcher Banner (col-span-2) */}
          <div className="lg:col-span-2 relative overflow-hidden bg-indigo-600 rounded-3xl p-8 sm:p-10 text-white shadow-xl shadow-indigo-600/10 flex flex-col justify-between min-h-[320px]">
            {/* Visual gradient shapes */}
            <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-indigo-500/20 translate-x-12 -translate-y-12 blur-xl pointer-events-none" />
            <div className="absolute right-12 bottom-0 h-48 w-48 rounded-full bg-indigo-700/30 translate-x-12 translate-y-12 blur-xl pointer-events-none" />

            <div className="relative z-10">
              <div className="h-12 w-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white mb-6">
                <Video className="h-6 w-6" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3 font-heading">
                Start Mock Interview
              </h2>
              <p className="text-indigo-100 text-sm sm:text-base max-w-lg leading-relaxed">
                Practice with an AI interviewer. Get real-time feedback, comprehensive performance reports, and actionable insights.
              </p>
            </div>

            <div className="mt-8 relative z-10">
              <Link
                href="/mock-interview/configure"
                className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-indigo-50 active:scale-95 text-indigo-600 font-semibold px-6 py-3.5 shadow-md shadow-indigo-950/10 transition-all text-sm sm:text-base"
              >
                <span>Start Interview</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Cards Widget list */}
          <div className="flex flex-col gap-6">
            {/* Widget 1: Coding Practice */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between min-h-[148px] hover:shadow-md transition-all">
              <div>
                <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 mb-4">
                  <Code className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-slate-800 font-heading">
                  Coding Practice
                </h4>
                <p className="text-slate-400 text-xs mt-1">
                  12 curated problems
                </p>
              </div>
              <div className="mt-4">
                <Link
                  href="/coding-practice"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 hover:gap-1.5 transition-all"
                >
                  <span>Explore</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Widget 2: Interview Prep */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between min-h-[148px] hover:shadow-md transition-all">
              <div>
                <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-slate-800 font-heading">
                  Interview Prep
                </h4>
                <p className="text-slate-400 text-xs mt-1">
                  6 topic guides
                </p>
              </div>
              <div className="mt-4">
                <Link
                  href="/interview-prep"
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 hover:gap-1.5 transition-all"
                >
                  <span>Study</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* History / Recent Sessions List (optional but highly premium) */}
        {!statsLoading && interviews.length > 0 && (
          <div className="mt-12 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6 font-heading">
              Recent Mock Interviews
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase font-semibold tracking-wider pb-3">
                    <th className="pb-3 pr-4">Domain</th>
                    <th className="pb-3 px-4">Level</th>
                    <th className="pb-3 px-4">Mode</th>
                    <th className="pb-3 px-4">Date</th>
                    <th className="pb-3 px-4">Score</th>
                    <th className="pb-3 px-4">Grade</th>
                    <th className="pb-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                  {interviews.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 pr-4 font-semibold text-slate-900 font-heading">{item.domain}</td>
                      <td className="py-4 px-4 text-xs font-medium bg-slate-50 text-slate-600 rounded-lg inline-block my-2">{item.experience_level}</td>
                      <td className="py-4 px-4">{item.answer_mode}</td>
                      <td className="py-4 px-4 text-slate-400">
                        {new Date(item.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-800">
                        {item.status === 'completed' ? `${item.overall_score || 0}/100` : <span className="text-slate-400 font-normal">Pending</span>}
                      </td>
                      <td className="py-4 px-4">
                        {item.status === 'completed' && item.overall_grade ? (
                          <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full font-bold text-xs ${
                            ['A', 'B'].includes(item.overall_grade) ? 'bg-emerald-50 text-emerald-600' :
                            item.overall_grade === 'C' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                          }`}>
                            {item.overall_grade}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="py-4 pl-4 text-right">
                        {item.status === 'completed' ? (
                          <Link
                            href={`/mock-interview/${item.id}/report`}
                            className="text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            View Report
                          </Link>
                        ) : (
                          <Link
                            href={`/mock-interview/${item.id}`}
                            className="text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            Resume
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
