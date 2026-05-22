"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  isMock: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMock, setIsMock] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const clientHasSupabase = isSupabaseConfigured();
      setIsMock(!clientHasSupabase);

      if (clientHasSupabase && supabase) {
        // Supabase Auth
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            createdAt: session.user.created_at,
          });
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            setUser({
              id: session.user.id,
              email: session.user.email || '',
              name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
              createdAt: session.user.created_at,
            });
          } else {
            setUser(null);
          }
          setLoading(false);
        });

        setLoading(false);
        return () => subscription.unsubscribe();
      } else {
        // Local Storage Mock Auth
        try {
          const sessionData = localStorage.getItem('ai_interview_session');
          if (sessionData) {
            setUser(JSON.parse(sessionData));
          }
        } catch (e) {
          console.error("Failed to parse local auth session", e);
        }
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!isMock && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { success: false, error: error.message };
      }
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          createdAt: data.user.created_at,
        });
      }
      return { success: true };
    } else {
      // Local Storage mock sign in
      const usersJson = localStorage.getItem('ai_interview_users');
      const users: Array<User & { password?: string }> = usersJson ? JSON.parse(usersJson) : [];
      const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!matchedUser) {
        return { success: false, error: "Invalid email or password." };
      }
      
      // Simple mockup doesn't check password complexity, just matches the simple string
      if (matchedUser.password !== password) {
        return { success: false, error: "Invalid email or password." };
      }

      const activeUser: User = {
        id: matchedUser.id,
        email: matchedUser.email,
        name: matchedUser.name,
        createdAt: matchedUser.createdAt,
      };

      localStorage.setItem('ai_interview_session', JSON.stringify(activeUser));
      setUser(activeUser);
      return { success: true };
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    if (!isMock && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || name,
          createdAt: data.user.created_at,
        });
      }
      return { success: true };
    } else {
      // Local Storage mock sign up
      const usersJson = localStorage.getItem('ai_interview_users');
      const users: Array<User & { password?: string }> = usersJson ? JSON.parse(usersJson) : [];
      
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, error: "User already exists with this email." };
      }

      const newUser = {
        id: crypto.randomUUID(),
        email: email,
        password: password,
        name: name || email.split('@')[0],
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      localStorage.setItem('ai_interview_users', JSON.stringify(users));

      const activeUser: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        createdAt: newUser.createdAt,
      };

      localStorage.setItem('ai_interview_session', JSON.stringify(activeUser));
      setUser(activeUser);
      return { success: true };
    }
  };

  const signOut = async () => {
    if (!isMock && supabase) {
      await supabase.auth.signOut();
      setUser(null);
    } else {
      localStorage.removeItem('ai_interview_session');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, isMock }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
