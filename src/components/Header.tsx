"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { LogOut, ChevronDown, LayoutDashboard, Code, BookOpen, Video } from 'lucide-react';

export default function Header() {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Coding Practice', href: '/coding-practice', icon: Code },
    { name: 'Interview Prep', href: '/interview-prep', icon: BookOpen },
    { name: 'Mock Interview', href: '/mock-interview/configure', icon: Video },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const getActiveTab = () => {
    if (pathname === '/dashboard') return 'Dashboard';
    if (pathname?.startsWith('/coding-practice')) return 'Coding Practice';
    if (pathname?.startsWith('/interview-prep')) return 'Interview Prep';
    if (pathname?.startsWith('/mock-interview')) return 'Mock Interview';
    return '';
  };

  const activeTab = getActiveTab();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white text-base shadow-sm">
              AI
            </div>
            <span className="hidden sm:inline-block text-base font-semibold text-slate-900 tracking-wide font-heading">
              AI Agentic Interview System
            </span>
          </Link>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex space-x-1">
            {navigation.map((item) => {
              const isActive = activeTab === item.name;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Action Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 py-2 px-3 sm:px-4 text-sm font-medium text-slate-700 transition-colors focus:outline-none"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 text-xs font-semibold uppercase">
                {user?.name ? user.name[0] : 'U'}
              </div>
              <span className="max-w-[100px] truncate">{user?.name || 'User'}</span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>

            {dropdownOpen && (
              <>
                {/* Backdrop overlay to close */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setDropdownOpen(false)}
                />
                
                <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-slate-100 bg-white p-2 shadow-xl ring-1 ring-black/5 focus:outline-none z-20">
                  <div className="px-3 py-2 border-b border-slate-100 text-xs text-slate-500 font-medium">
                    Signed in as <span className="font-semibold text-slate-700 block truncate">{user?.email}</span>
                  </div>
                  <div className="py-1">
                    {/* Mobile nav links */}
                    <div className="md:hidden border-b border-slate-100 pb-1 mb-1">
                      {navigation.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg"
                        >
                          <item.icon className="h-4 w-4 text-slate-400" />
                          <span>{item.name}</span>
                        </Link>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleSignOut();
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors font-medium text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
