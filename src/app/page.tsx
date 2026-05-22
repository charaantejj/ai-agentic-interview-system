"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const router = useRouter();

  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (isSignUpMode) {
        if (!email || !password || !name) {
          setErrorMsg('All fields are required.');
          setIsSubmitting(false);
          return;
        }
        const res = await signUp(email, password, name);
        if (!res.success) {
          setErrorMsg(res.error || 'Failed to sign up.');
        } else {
          router.push('/dashboard');
        }
      } else {
        if (!email || !password) {
          setErrorMsg('Email and password are required.');
          setIsSubmitting(false);
          return;
        }
        const res = await signIn(email, password);
        if (!res.success) {
          setErrorMsg(res.error || 'Failed to sign in.');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
          <p className="text-slate-400 text-sm font-medium">Checking credentials...</p>
        </div>
      </div>
    );
  }

  const features = [
    "AI-powered mock interviews with Gemini",
    "Voice & text interview modes",
    "Comprehensive performance reports",
    "DSA, System Design, Behavioral prep",
    "MNC-level interview standards"
  ];

  return (
    <main className="flex min-h-screen w-full flex-col md:flex-row bg-[#0F172A] md:bg-white">
      {/* Left Panel - Dark Navy (~55% width) */}
      <section className="flex flex-col justify-between w-full md:w-[55%] bg-[#0F172A] text-white p-8 md:p-16 min-h-[40vh] md:min-h-screen">
        {/* App Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white text-lg tracking-wide shadow-md shadow-indigo-600/20">
            AI
          </div>
          <span className="text-lg font-semibold tracking-wide font-heading">
            AI Agentic Interview System
          </span>
        </div>

        {/* Hero Content */}
        <div className="my-auto py-12 md:py-0 max-w-xl">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight font-heading leading-tight mb-4">
            Ace your next <br />
            <span className="text-indigo-400">MNC interview</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg mb-10 leading-relaxed font-sans">
            Practice with an AI interviewer trained on real MNC interview patterns.
          </p>

          {/* Bullet Points */}
          <ul className="space-y-4">
            {features.map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-slate-300 text-sm md:text-base font-medium">
                <CheckCircle2 className="h-5 w-5 text-indigo-500 shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer info */}
        <div className="text-xs text-slate-500 font-medium">
          © {new Date().getFullYear()} AI Agentic Interview System. Powered by Gemini.
        </div>
      </section>

      {/* Right Panel - White (~45% width) */}
      <section className="flex flex-col justify-center items-center w-full md:w-[45%] bg-white p-8 md:p-16 min-h-[60vh] md:min-h-screen">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8 text-center md:text-left">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight font-heading mb-2">
              {isSignUpMode ? 'Create account' : 'Welcome back'}
            </h2>
            <p className="text-slate-500 text-sm">
              {isSignUpMode ? 'Get started with your preparation' : 'Sign in to continue your preparation'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 font-medium">
                {errorMsg}
              </div>
            )}

            {isSignUpMode && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 tracking-wide uppercase">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none transition-colors"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 tracking-wide uppercase">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 tracking-wide uppercase">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 pl-4 pr-10 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>{isSignUpMode ? 'Sign up →' : 'Sign in →'}</span>
              )}
            </button>
          </form>

          {/* Toggle Link */}
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setIsSignUpMode(!isSignUpMode);
                setErrorMsg('');
              }}
              className="text-slate-500 hover:text-slate-700 text-sm font-medium"
            >
              {isSignUpMode ? (
                <>
                  Already have an account? <span className="text-indigo-600 hover:underline">Sign in</span>
                </>
              ) : (
                <>
                  Don&apos;t have an account? <span className="text-indigo-600 hover:underline">Sign up</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
