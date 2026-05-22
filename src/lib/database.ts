import { supabase, isSupabaseConfigured } from './supabase';

export interface Interview {
  id: string;
  user_id: string;
  domain: string;
  experience_level: string;
  answer_mode: string;
  status: 'pending' | 'completed';
  overall_score?: number;
  overall_grade?: string;
  assessment_summary?: string;
  scores?: {
    technical: number;
    problem_solving: number;
    communication: number;
    code_quality: number;
    system_thinking: number;
  };
  created_at: string;
  completed_at?: string;
}

export interface Message {
  id: string;
  interview_id: string;
  sender: 'interviewer' | 'candidate';
  message: string;
  created_at: string;
}

const isMock = !isSupabaseConfigured();

// Helper to get local data
const getLocalInterviews = (): Interview[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('ai_interview_history');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Error reading mock interviews", e);
    return [];
  }
};

const saveLocalInterviews = (interviews: Interview[]) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('ai_interview_history', JSON.stringify(interviews));
  } catch (e) {
    console.error("Error saving mock interviews", e);
  }
};

const getLocalMessages = (): Message[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('ai_interview_messages');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Error reading mock messages", e);
    return [];
  }
};

const saveLocalMessages = (messages: Message[]) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('ai_interview_messages', JSON.stringify(messages));
  } catch (e) {
    console.error("Error saving mock messages", e);
  }
};

export const database = {
  // Create an interview session
  async createInterview(
    userId: string,
    domain: string,
    experienceLevel: string,
    answerMode: string
  ): Promise<Interview> {
    const newInterview: Interview = {
      id: crypto.randomUUID(),
      user_id: userId,
      domain,
      experience_level: experienceLevel,
      answer_mode: answerMode,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('interviews')
        .insert({
          id: newInterview.id,
          user_id: userId,
          domain,
          experience_level: experienceLevel,
          answer_mode: answerMode,
          status: 'pending',
        })
        .select()
        .single();
      
      if (error) {
        console.error("Supabase createInterview error, falling back to local storage:", error);
      } else if (data) {
        return data as Interview;
      }
    }

    // LocalStorage Fallback
    const list = getLocalInterviews();
    list.push(newInterview);
    saveLocalInterviews(list);
    return newInterview;
  },

  // Get all interviews for a user
  async getInterviews(userId: string): Promise<Interview[]> {
    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('interviews')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error("Supabase getInterviews error, falling back to local storage:", error);
      } else if (data) {
        return data as Interview[];
      }
    }

    // LocalStorage Fallback
    return getLocalInterviews()
      .filter(i => i.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  // Get specific interview details
  async getInterviewById(id: string): Promise<Interview | null> {
    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('interviews')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        console.error(`Supabase getInterviewById error for ${id}, falling back to local storage:`, error);
      } else if (data) {
        return data as Interview;
      }
    }

    // LocalStorage Fallback
    const item = getLocalInterviews().find(i => i.id === id);
    return item || null;
  },

  // Update interview metrics and status
  async updateInterview(id: string, updates: Partial<Interview>): Promise<Interview | null> {
    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('interviews')
        .update({
          ...updates,
          completed_at: updates.status === 'completed' ? new Date().toISOString() : undefined,
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error(`Supabase updateInterview error for ${id}, falling back to local storage:`, error);
      } else if (data) {
        return data as Interview;
      }
    }

    // LocalStorage Fallback
    const list = getLocalInterviews();
    const idx = list.findIndex(i => i.id === id);
    if (idx !== -1) {
      const updated = {
        ...list[idx],
        ...updates,
        completed_at: updates.status === 'completed' ? new Date().toISOString() : list[idx].completed_at,
      };
      list[idx] = updated;
      saveLocalInterviews(list);
      return updated;
    }
    return null;
  },

  // Get messages for an interview
  async getMessages(interviewId: string): Promise<Message[]> {
    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('interview_id', interviewId)
        .order('created_at', { ascending: true });
      
      if (error) {
        console.error("Supabase getMessages error, falling back to local storage:", error);
      } else if (data) {
        return data as Message[];
      }
    }

    // LocalStorage Fallback
    return getLocalMessages()
      .filter(m => m.interview_id === interviewId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  // Save conversation log message
  async saveMessage(interviewId: string, sender: 'interviewer' | 'candidate', message: string): Promise<Message> {
    const newMessage: Message = {
      id: crypto.randomUUID(),
      interview_id: interviewId,
      sender,
      message,
      created_at: new Date().toISOString(),
    };

    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          id: newMessage.id,
          interview_id: interviewId,
          sender,
          message,
        })
        .select()
        .single();
      
      if (error) {
        console.error("Supabase saveMessage error, falling back to local storage:", error);
      } else if (data) {
        return data as Message;
      }
    }

    // LocalStorage Fallback
    const list = getLocalMessages();
    list.push(newMessage);
    saveLocalMessages(list);
    return newMessage;
  },

  // Get all study progress for a user
  async getUserProgress(userId: string): Promise<Record<number, number[]>> {
    if (!isMock && supabase) {
      const { data, error } = await supabase
        .from('user_progress')
        .select('guide_id, completed_modules')
        .eq('user_id', userId);
      
      if (error) {
        console.error("Supabase getUserProgress error, falling back to local storage:", error);
      } else if (data) {
        const progressMap: Record<number, number[]> = {};
        data.forEach((row: { guide_id: number; completed_modules: number[] }) => {
          progressMap[row.guide_id] = row.completed_modules || [];
        });
        return progressMap;
      }
    }

    // LocalStorage Fallback (scoped to userId)
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(`ai_prep_completed_modules_${userId}`);
        return stored ? JSON.parse(stored) : {};
      } catch (e) {
        console.error("Error reading user progress from local storage:", e);
      }
    }
    return {};
  },

  // Save study progress for a user and guide
  async saveUserProgress(userId: string, guideId: number, completedModules: number[]): Promise<void> {
    if (!isMock && supabase) {
      // Upsert progress
      const { error } = await supabase
        .from('user_progress')
        .upsert({
          user_id: userId,
          guide_id: guideId,
          completed_modules: completedModules,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,guide_id'
        });
      
      if (error) {
        console.error(`Supabase saveUserProgress error for guide ${guideId}, falling back to local storage:`, error);
      } else {
        return;
      }
    }

    // LocalStorage Fallback (scoped to userId)
    if (typeof window !== 'undefined') {
      try {
        const key = `ai_prep_completed_modules_${userId}`;
        const stored = localStorage.getItem(key);
        const progressMap = stored ? JSON.parse(stored) : {};
        progressMap[guideId] = completedModules;
        localStorage.setItem(key, JSON.stringify(progressMap));
      } catch (e) {
        console.error("Error saving user progress to local storage:", e);
      }
    }
  }
};
