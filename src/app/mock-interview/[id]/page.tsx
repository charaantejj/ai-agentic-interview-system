"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { database, Interview, Message } from '@/lib/database';
import { 
  Volume2, 
  VolumeX, 
  Send, 
  Mic, 
  MicOff, 
  Keyboard, 
  Loader2,
  ChevronLeft,
  Bot
} from 'lucide-react';
import Link from 'next/link';




// Pre-defined interview questions by domain
const QUESTIONS_BY_DOMAIN: Record<string, string[]> = {
  'Data Structures & Algorithms': [
    "Hello, I'm Alex. Let's start with Data Structures & Algorithms. Could you explain the difference between a Hash Map and a TreeMap, and when you would prefer one over the other?",
    "Excellent comparison. Let's design a coding problem now. Suppose you need to find the longest substring without repeating characters in a given string. What approach would you take, and what is its time complexity?",
    "Great. How would you optimize that sliding window approach, and what are the edge cases to keep in mind?",
    "Let's discuss memory. What is a memory leak, and how does garbage collection handle circular references in Javascript or Java?",
    "Thank you. Lastly, in a distributed system, how would you implement a rate limiter to throttle API requests? What data structure would you use?"
  ],
  'System Design': [
    "Hello, I'm Alex. Let's dive into System Design. How would you design a scalable URL shortening service like TinyURL? What database would you choose?",
    "Good choices. How would you handle horizontal scaling and cache invalidation as the read requests grow exponentially?",
    "Perfect. Now, how would you design a rate limiter for this system to protect it from DDoS attacks?",
    "Let's discuss database sharding. What is the difference between vertical and horizontal sharding, and how do you handle cross-shard queries?",
    "Lastly, how do you handle consistency vs availability in your URL shortener service based on the CAP theorem?"
  ],
  'Frontend Development': [
    "Hello, I'm Alex. Let's discuss Frontend Development. Can you explain the difference between Server-Side Rendering (SSR) and Static Site Generation (SSG) in modern frameworks like Next.js?",
    "Excellent. How do you optimize the performance of a React application that is rendering a huge list of dynamic items?",
    "Good tips. Let's talk about Web Core Vitals. What is LCP (Largest Contentful Paint) and how would you optimize it?",
    "Let's discuss layout. How does the browser layout engine calculate box models, and when would you use CSS container queries instead of media queries?",
    "Lastly, what security measures should you implement on the client side to protect against Cross-Site Scripting (XSS) and CSRF attacks?"
  ],
  'Backend Development': [
    "Hello, I'm Alex. Let's discuss Backend Development. What is your process for designing a robust, RESTful API endpoint structure, and how do you handle versioning?",
    "Good architecture. How would you handle authentication and authorization across multiple microservices securely?",
    "Excellent. Let's talk about databases. What is the difference between SQL transactions (ACID properties) and NoSQL eventual consistency, and when would you choose one over the other?",
    "How do you handle asynchronous background processing and message queues (like RabbitMQ or Kafka) when an API needs to trigger a long-running task?",
    "Lastly, how do you diagnose and debug a slow query or bottleneck in a high-traffic production backend application?"
  ],
  'Machine Learning': [
    "Hello, I'm Alex. Let's discuss Machine Learning. Can you explain the bias-variance tradeoff and how you would diagnose model overfitting?",
    "Excellent. How do you handle highly imbalanced datasets when training a classification model?",
    "Good. Let's talk about deep learning. What is the role of activation functions, and why is ReLU preferred over Sigmoid in hidden layers?",
    "How would you evaluate and validate a recommendation system model before deploying it to production?",
    "Lastly, what is the difference between feature engineering and feature selection, and how do you implement them?"
  ],
  'Behavioral / HR': [
    "Hello, I'm Alex. I've reviewed your resume, and I'd like to get started. To kick things off, could you walk me through your background and tell me about a specific technical project you've worked on that you are particularly proud of?",
    "It's a pleasure to meet you. Thank you for that overview. Could you describe a time when you encountered a significant technical challenge or a bug during a project and the specific steps you took to resolve it?",
    "That shows resilience. Tell me about a time you had to make a trade-off between code quality and meeting a tight deadline. How did you decide and what was the outcome?",
    "Interesting. How do you handle constructive criticism or code review feedback that you disagree with?",
    "Finally, why do you want to join our company, and what unique value do you bring to this engineering team?"
  ]
};

const DEFAULT_QUESTIONS = [
  "Hello, I'm Alex. Could you start by introducing yourself and sharing details of a project you've built recently?",
  "Excellent. What was the most challenging technical hurdle you faced in that project, and how did you overcome it?",
  "Great. How did you manage testing and verification in that system?",
  "Let's discuss teamwork. Can you share an instance where you disagreed with a colleague on a technical decision? How was it resolved?",
  "Lastly, what are your professional goals for the next 2 years, and how does this role fit into them?"
];

export default function ActiveInterviewPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  
  const id = params?.id as string;

  const [interview, setInterview] = useState<Interview | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [aiTyping, setAiTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);

  // Input states
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  
  const webSocketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const finalizedTranscriptRef = useRef('');
  const currentInterimRef = useRef('');
  const transcriptRef = useRef('');
  const isRecordingRef = useRef(false);

  // Question tracking
  const [questionIndex, setQuestionIndex] = useState(0);
  const questionsListRef = useRef<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // Text to Speech
  const speakMessage = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    // Cancel current speech
    window.speechSynthesis.cancel();

    if (!soundEnabled) {
      setIsSpeaking(false);
      return;
    }

    // Clean text: strip markdown if any
    const cleanText = text.replace(/[*_`#\-]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Attempt to set a high-quality english voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.lang.includes('en-GB') || 
      v.lang.includes('en-US') || 
      v.lang.includes('en-IN')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Trigger speech when a new interviewer message is received
  useEffect(() => {
    if (messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.sender === 'interviewer') {
      speakMessage(lastMsg.message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  // Cancel speech when sound is disabled
  useEffect(() => {
    if (!soundEnabled) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
  }, [soundEnabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
      if (audioStreamRef.current) {
        try {
          audioStreamRef.current.getTracks().forEach(track => track.stop());
        } catch {}
      }
      if (webSocketRef.current) {
        try {
          webSocketRef.current.close();
        } catch {}
      }
    };
  }, []);

  // Fetch interview and messages
  useEffect(() => {
    const loadInterview = async () => {
      if (!id || !user) return;
      try {
        const item = await database.getInterviewById(id);
        if (!item) {
          router.push('/dashboard');
          return;
        }

        if (item.status === 'completed') {
          router.push(`/mock-interview/${id}/report`);
          return;
        }

        setInterview(item);
        
        // Load questions list based on domain
        const domainQuestions = QUESTIONS_BY_DOMAIN[item.domain] || DEFAULT_QUESTIONS;
        questionsListRef.current = domainQuestions;

        // Load existing messages
        const logs = await database.getMessages(id);
        setMessages(logs);

        // Calculate progress based on interviewer messages
        const interviewerMsgsCount = logs.filter(m => m.sender === 'interviewer').length;
        
        if (interviewerMsgsCount === 0) {
          // Send first question
          setAiTyping(true);
          setTimeout(async () => {
            const firstQ = domainQuestions[0];
            const savedMsg = await database.saveMessage(id, 'interviewer', firstQ);
            setMessages([savedMsg]);
            setQuestionIndex(0);
            setAiTyping(false);
          }, 1500);
        } else {
          // Resume state
          const candidateMsgsCount = logs.filter(m => m.sender === 'candidate').length;
          setQuestionIndex(candidateMsgsCount);
        }
      } catch (e) {
        console.error("Error loading interview", e);
      } finally {
        setPageLoading(false);
      }
    };

    if (user && id) {
      loadInterview();
    }
  }, [id, user, router]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiTyping]);

  // Recording Timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingSeconds(0);
    }

    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  const handleSendText = async (textToSend: string) => {
    if (!textToSend.trim() || !interview || aiTyping) return;

    const currentQIdx = questionIndex;
    
    // 1. Save candidate message
    const candidateMsg = await database.saveMessage(interview.id, 'candidate', textToSend);
    setMessages(prev => [...prev, candidateMsg]);
    setTextInput('');
    
    const nextQIdx = currentQIdx + 1;
    setQuestionIndex(nextQIdx);

    // 2. Check if interview is complete
    if (nextQIdx >= questionsListRef.current.length) {
      setAiTyping(true);
      setTimeout(async () => {
        await finishInterview();
      }, 2000);
    } else {
      // 3. Generate next question
      setAiTyping(true);
      setTimeout(async () => {
        const nextQuestion = questionsListRef.current[nextQIdx];
        const savedQ = await database.saveMessage(interview.id, 'interviewer', nextQuestion);
        setMessages(prev => [...prev, savedQ]);
        setAiTyping(false);
      }, 2000);
    }
  };

  const requestMicPermission = async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setMicPermissionDenied(false);
      return true;
    } catch (err) {
      console.error("Microphone permission denied:", err);
      setMicPermissionDenied(true);
      return false;
    }
  };

  const handleSelectVoiceMode = async () => {
    setInputMode('voice');
    setVoiceWarning(null);
    await requestMicPermission();
  };

  const handleSelectTextMode = () => {
    setInputMode('text');
    setVoiceWarning(null);
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {}
      }
      mediaRecorderRef.current = null;

      if (audioStreamRef.current) {
        try {
          audioStreamRef.current.getTracks().forEach(track => track.stop());
        } catch {}
        audioStreamRef.current = null;
      }

      if (webSocketRef.current) {
        try {
          webSocketRef.current.close();
        } catch {}
        webSocketRef.current = null;
      }

      setIsRecording(false);
      isRecordingRef.current = false;
      setTranscript('');
      transcriptRef.current = '';
      finalizedTranscriptRef.current = '';
      currentInterimRef.current = '';
    }
  };

  const startVoiceRecording = async () => {
    const hasPermission = await requestMicPermission();
    if (!hasPermission) return;

    setTranscript('');
    transcriptRef.current = '';
    finalizedTranscriptRef.current = '';
    currentInterimRef.current = '';
    setVoiceWarning(null);
    setIsRecording(true);
    isRecordingRef.current = true;

    // Clean up any existing connection/recording first
    if (webSocketRef.current) {
      try {
        webSocketRef.current.close();
      } catch {}
      webSocketRef.current = null;
    }
    if (mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
      mediaRecorderRef.current = null;
    }
    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      } catch {}
      audioStreamRef.current = null;
    }

    try {
      // 1. Fetch temporary token from secure API route
      const tokenRes = await fetch('/api/deepgram-token', { method: 'POST' });
      if (!tokenRes.ok) {
        throw new Error('Failed to fetch Deepgram token');
      }
      const tokenData = await tokenRes.json();
      if (!tokenData.token) {
        throw new Error(tokenData.error || 'Token missing from response');
      }
      const token = tokenData.token;

      // 2. Obtain mic stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      // 3. Establish WebSocket connection to Deepgram
      const wsUrl = 'wss://api.deepgram.com/v1/listen?model=nova-2&interim_results=true&smart_format=true';
      const ws = new WebSocket(wsUrl, ['token', token]);
      webSocketRef.current = ws;

      ws.onopen = () => {
        console.log('Deepgram WebSocket connection opened');
        
        // 4. Initialize and start MediaRecorder once socket is open
        let mimeType = 'audio/webm';
        if (typeof MediaRecorder.isTypeSupported === 'function') {
          if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
            mimeType = 'audio/webm;codecs=opus';
          } else if (MediaRecorder.isTypeSupported('audio/webm')) {
            mimeType = 'audio/webm';
          } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
            mimeType = 'audio/ogg;codecs=opus';
          } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
            mimeType = 'audio/mp4';
          }
        }

        const mediaRecorder = new MediaRecorder(stream, { mimeType });
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0 && ws.readyState === WebSocket.OPEN) {
            ws.send(event.data);
          }
        };

        mediaRecorder.start(250);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const channel = data.channel;
          if (!channel) return;
          const alternatives = channel.alternatives;
          if (!alternatives || alternatives.length === 0) return;
          const segmentText = alternatives[0].transcript;

          if (data.is_final) {
            if (segmentText) {
              finalizedTranscriptRef.current += (finalizedTranscriptRef.current ? ' ' : '') + segmentText;
            }
            currentInterimRef.current = '';
          } else {
            currentInterimRef.current = segmentText;
          }

          const displayTranscript = (finalizedTranscriptRef.current + ' ' + currentInterimRef.current).trim();
          transcriptRef.current = displayTranscript;
          setTranscript(displayTranscript);
        } catch (err) {
          console.error('Error parsing Deepgram message:', err);
        }
      };

      ws.onerror = (event) => {
        console.error('Deepgram WebSocket error:', event);
        setVoiceWarning('Transcription failed, please try text mode');
      };

      ws.onclose = (event) => {
        console.log('Deepgram WebSocket closed:', event.code, event.reason);
      };

    } catch (err) {
      console.error('Error starting voice recording with Deepgram:', err);
      setVoiceWarning('Transcription failed, please try text mode');
      setIsRecording(false);
      isRecordingRef.current = false;
    }
  };

  const cancelVoiceRecording = () => {
    setIsRecording(false);
    isRecordingRef.current = false;
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
    setRecordingSeconds(0);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;

    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      } catch {}
      audioStreamRef.current = null;
    }

    if (webSocketRef.current) {
      try {
        webSocketRef.current.close();
      } catch {}
      webSocketRef.current = null;
    }

    setTranscript('');
    transcriptRef.current = '';
    finalizedTranscriptRef.current = '';
    currentInterimRef.current = '';
    setVoiceWarning(null);
  };

  const stopVoiceRecording = () => {
    setIsRecording(false);
    isRecordingRef.current = false;
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;

    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      } catch {}
      audioStreamRef.current = null;
    }

    if (webSocketRef.current) {
      try {
        webSocketRef.current.close();
      } catch {}
      webSocketRef.current = null;
    }

    const finalAnswer = transcriptRef.current.trim();
    if (finalAnswer) {
      handleSendText(finalAnswer);
      setVoiceWarning(null);
    } else {
      setVoiceWarning("No speech detected, please try again");
    }
    setTranscript('');
    transcriptRef.current = '';
    finalizedTranscriptRef.current = '';
    currentInterimRef.current = '';
  };

  // Perform scoring logic & evaluation
  const finishInterview = async () => {
    if (!interview) return;

    setIsEvaluating(true);
    setEvaluationError(null);

    try {
      // Get current messages list
      const currentLogs = await database.getMessages(id);
      
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interviewId: interview.id,
          domain: interview.domain,
          experienceLevel: interview.experience_level,
          messages: currentLogs.map(m => ({ sender: m.sender, message: m.message })),
          candidateName: user?.name || 'candidate',
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || `Evaluation API failed with status ${res.status}`);
      }

      const evaluation = await res.json();

      // Validate evaluation fields
      if (
        typeof evaluation.overall_score !== 'number' ||
        !evaluation.overall_grade ||
        !evaluation.assessment_summary ||
        !evaluation.scores ||
        typeof evaluation.scores.technical !== 'number' ||
        typeof evaluation.scores.problem_solving !== 'number' ||
        typeof evaluation.scores.communication !== 'number' ||
        typeof evaluation.scores.code_quality !== 'number' ||
        typeof evaluation.scores.system_thinking !== 'number'
      ) {
        throw new Error("Evaluation response structure is incomplete or invalid.");
      }

      await database.updateInterview(interview.id, {
        status: 'completed',
        overall_score: evaluation.overall_score,
        overall_grade: evaluation.overall_grade,
        assessment_summary: evaluation.assessment_summary,
        scores: {
          technical: evaluation.scores.technical,
          problem_solving: evaluation.scores.problem_solving,
          communication: evaluation.scores.communication,
          code_quality: evaluation.scores.code_quality,
          system_thinking: evaluation.scores.system_thinking,
        },
      });

      router.push(`/mock-interview/${interview.id}/report`);
    } catch (e) {
      console.error("Evaluation error:", e);
      const errorMessage = e instanceof Error ? e.message : "Failed to generate evaluation report.";
      setEvaluationError(errorMessage);
    } finally {
      setIsEvaluating(false);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  if (isEvaluating) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-900 text-white z-50">
        <div className="flex flex-col items-center gap-6 max-w-md text-center p-6 animate-fade-in">
          <Loader2 className="h-16 w-16 animate-spin text-indigo-500" />
          <div>
            <h3 className="text-xl font-bold font-heading mb-2">Analyzing Responses</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Alex is evaluating your answers, domain knowledge, and communication style to compile a detailed performance report. Please wait...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (evaluationError) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-900 text-white z-50">
        <div className="flex flex-col items-center gap-6 max-w-md text-center p-8 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl animate-fade-in">
          <div className="h-16 w-16 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-2xl flex items-center justify-center">
            <Bot className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold font-heading text-rose-500 mb-2">Evaluation Failed</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              {evaluationError}
            </p>
            <p className="text-slate-500 text-xs leading-relaxed">
              Make sure your <code className="bg-slate-900 text-indigo-400 px-1.5 py-0.5 rounded font-mono">GEMINI_API_KEY</code> is correctly set in your environment variables and try again.
            </p>
          </div>
          <div className="flex gap-4 w-full">
            <button
              onClick={() => {
                setEvaluationError(null);
                finishInterview();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all"
            >
              Retry
            </button>
            <Link
              href="/dashboard"
              className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm transition-all border border-slate-800 flex items-center justify-center"
            >
              Exit
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (pageLoading || !interview) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-slate-500 text-sm font-medium">Preparing interview room...</p>
        </div>
      </div>
    );
  }

  const totalQuestions = questionsListRef.current.length;

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Top Navbar */}
      <div className="flex items-center justify-between border-b border-slate-150 bg-white px-6 py-4 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-slate-800 text-sm md:text-base">
              {interview.domain}
            </span>
            <span className="h-4 w-px bg-slate-200" />
            <span className="text-xs bg-slate-50 text-slate-500 border border-slate-100 rounded-lg px-2.5 py-1 font-medium">
              {interview.experience_level}
            </span>
            <span className="h-4 w-px bg-slate-200" />
            <span className="text-xs font-bold text-indigo-600 uppercase font-heading bg-indigo-50 px-2 py-0.5 rounded">
              Q{Math.min(questionIndex + 1, totalQuestions)}
            </span>
          </div>
        </div>

        <div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2.5 rounded-xl border transition-colors ${
              soundEnabled
                ? 'border-indigo-100 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Side Pane - Avatar & Details */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-100 bg-white p-6 flex flex-col justify-between shrink-0">
          
          {/* Avatar Area */}
          <div className="flex flex-col items-center py-6">
            {/* Styled cartoon character avatar matching the mockup */}
            <div className="relative h-44 w-44 rounded-3xl bg-indigo-50/50 border-2 border-indigo-100/50 flex items-center justify-center shadow-inner overflow-hidden mb-4">
              <svg className="w-40 h-40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Hair Background */}
                <path d="M22 45C22 25 35 15 50 15C65 15 78 25 78 45V50H22V45Z" fill="#2D1A12" />
                {/* Ears */}
                <circle cx="21" cy="48" r="6" fill="#F1C27D" />
                <circle cx="79" cy="48" r="6" fill="#F1C27D" />
                {/* Face */}
                <path d="M25 45C25 30 35 26 50 26C65 26 75 30 75 45C75 62 64 68 50 68C36 68 25 62 25 45Z" fill="#F3D1A5" />
                {/* Eyebrows */}
                <path d="M31 38C34 36 38 37 40 39" stroke="#2D1A12" strokeWidth="2" strokeLinecap="round" />
                <path d="M69 38C66 36 62 37 60 39" stroke="#2D1A12" strokeWidth="2" strokeLinecap="round" />
                {/* Eyes */}
                <ellipse cx="36" cy="43" rx="4" ry="3.5" fill="#3D2314" />
                <ellipse cx="64" cy="43" rx="4" ry="3.5" fill="#3D2314" />
                {/* Glasses bridge & frame */}
                <circle cx="36" cy="43" r="7.5" stroke="#222" strokeWidth="1.5" />
                <circle cx="64" cy="43" r="7.5" stroke="#222" strokeWidth="1.5" />
                <path d="M43.5 43H56.5" stroke="#222" strokeWidth="1.5" />
                {/* Nose */}
                <path d="M47 48L50 53L53 48" stroke="#DCA269" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                {/* Mouth (smiling or slightly speaking depending on status) */}
                {isSpeaking ? (
                  <ellipse cx="50" cy="59" rx="5" ry="3.5" fill="#D32F2F" className="animate-mouth-talk" style={{ transformOrigin: '50px 59px' }} />
                ) : aiTyping ? (
                  <ellipse cx="50" cy="59" rx="6" ry="1.5" fill="#D32F2F" />
                ) : (
                  <path d="M44 58C46 61 54 61 56 58" stroke="#A16949" strokeWidth="2" strokeLinecap="round" />
                )}
                {/* Collar & Shirt */}
                <path d="M35 68L50 78L65 68V78H35V68Z" fill="#FFFFFF" />
                {/* Suit Jacket */}
                <path d="M22 78L32 68L35 78H22Z" fill="#1E293B" />
                <path d="M78 78L68 68L65 78H78Z" fill="#1E293B" />
                <path d="M35 78H65L55 90H45L35 78Z" fill="#1E293B" />
                {/* Tie */}
                <path d="M47 75L50 72L53 75L51 90H49L47 75Z" fill="#4F46E5" />
              </svg>

              {/* Status Ripple Indicator */}
              <div className={`absolute bottom-3 right-3 flex h-4 w-4`}>
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  aiTyping || isSpeaking ? 'bg-indigo-400' : 'bg-emerald-400'
                }`}></span>
                <span className={`relative inline-flex rounded-full h-4 w-4 ${
                  aiTyping || isSpeaking ? 'bg-indigo-500' : 'bg-emerald-500'
                }`}></span>
              </div>
            </div>

            <h4 className="text-base font-bold text-slate-800 font-heading">
              Alex
            </h4>
            <p className="text-slate-400 text-xs mt-0.5">
              AI Interviewer
            </p>
          </div>

          {/* Progress Tracker */}
          <div className="border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between mb-3 text-xs font-semibold text-slate-400">
              <span className="uppercase tracking-wider">Progress</span>
              <span>{Math.min(questionIndex, totalQuestions)} / {totalQuestions} questions</span>
            </div>
            
            {/* Dots representation matching screenshot progress */}
            <div className="flex items-center gap-2 mb-6">
              {Array.from({ length: totalQuestions }).map((_, idx) => {
                const isActive = idx < questionIndex;
                const isCurrent = idx === questionIndex;
                return (
                  <div
                    key={idx}
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                      isActive 
                        ? 'bg-indigo-600 ring-2 ring-indigo-600/10' 
                        : isCurrent 
                        ? 'bg-indigo-400 ring-4 ring-indigo-100 animate-pulse' 
                        : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Session Info */}
          <div className="border-t border-slate-100 pt-6">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 font-heading">
              Session Info
            </h5>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Domain</span>
                <span className="text-slate-700 font-semibold">{interview.domain}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Level</span>
                <span className="text-slate-700 font-semibold">{interview.experience_level}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Mode</span>
                <span className="text-slate-700 font-semibold">{interview.answer_mode}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side - Conversation History & Input */}
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
          
          {/* Messages Logs Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg) => {
              const isAI = msg.sender === 'interviewer';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isAI ? 'justify-start' : 'justify-end'} animate-fade-in`}
                >
                  <div className={`flex gap-3 max-w-[85%] sm:max-w-[70%] ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
                    {/* Tiny Avatar or Icon */}
                    <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center shadow-sm text-xs font-bold ${
                      isAI ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {isAI ? <Bot className="h-4 w-4" /> : user?.name ? user.name[0].toUpperCase() : 'C'}
                    </div>

                    <div className={`p-4 rounded-2xl shadow-sm text-sm sm:text-base leading-relaxed ${
                      isAI
                        ? 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
                        : 'bg-indigo-600 text-white rounded-tr-none'
                    }`}>
                      {msg.message}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* AI Typing State */}
            {aiTyping && (
              <div className="flex justify-start">
                <div className="flex gap-3 max-w-[70%]">
                  <div className="h-8 w-8 rounded-lg shrink-0 flex items-center justify-center shadow-sm bg-indigo-100 text-indigo-600">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="p-4 bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5 py-5 px-6">
                    <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Panel */}
          <div className="bg-white border-t border-slate-100 p-6 z-15">
            {/* Input Mode Selector */}
            <div className="flex justify-center mb-6">
              <div className="inline-flex rounded-xl bg-slate-50 border border-slate-100 p-1">
                <button
                  onClick={handleSelectTextMode}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                    inputMode === 'text'
                      ? 'bg-white shadow-sm text-indigo-600 border border-slate-100'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Keyboard className="h-4 w-4" />
                  <span>Text</span>
                </button>
                <button
                  onClick={handleSelectVoiceMode}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                    inputMode === 'voice'
                      ? 'bg-rose-50/50 shadow-sm text-rose-600 border border-rose-100'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Mic className="h-4 w-4" />
                  <span>Voice</span>
                </button>
              </div>
            </div>

            {/* Input Action Area */}
            {inputMode === 'text' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendText(textInput);
                }}
                className="flex items-end gap-3 max-w-4xl mx-auto"
              >
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  disabled={aiTyping}
                  placeholder="Type your response..."
                  rows={2}
                  className="flex-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none transition-colors resize-none disabled:opacity-50"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendText(textInput);
                    }
                  }}
                />
                <button
                  type="submit"
                  disabled={!textInput.trim() || aiTyping}
                  className="h-12 w-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white shrink-0 flex items-center justify-center shadow-md shadow-indigo-600/5 active:scale-95 transition-all"
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
            ) : (
              <div className="flex flex-col items-center justify-center py-4 max-w-xl mx-auto w-full">
                {micPermissionDenied ? (
                  <div className="flex flex-col items-center gap-4 p-5 bg-rose-50 border border-rose-100 rounded-2xl text-center w-full animate-fade-in">
                    <div className="h-12 w-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                      <MicOff className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-rose-800">Microphone Access Denied</h4>
                      <p className="text-rose-600 text-xs max-w-sm">
                        Microphone access is required for voice mode. Please allow it in your browser settings.
                      </p>
                    </div>
                    <button
                      onClick={requestMicPermission}
                      className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg active:scale-95 transition-all"
                    >
                      Try Again
                    </button>
                  </div>
                ) : isRecording ? (
                  <div className="flex flex-col items-center gap-4 w-full animate-fade-in">
                    {/* Live Transcript Display */}
                    <div className="w-full max-w-md p-4 bg-slate-50 border border-slate-150 rounded-2xl text-sm text-slate-700 italic text-center max-h-24 overflow-y-auto mb-2 shadow-inner">
                      {transcript ? (
                        <span className="text-slate-800 font-medium">“{transcript}”</span>
                      ) : (
                        <span className="text-slate-400">Listening... Speak to see transcript</span>
                      )}
                    </div>

                    {/* Animated Sound Wave Blocks & Timer */}
                    <div className="flex items-center gap-4 bg-rose-50/50 border border-rose-100 rounded-2xl px-6 py-3 mb-2">
                      <div className="flex items-end justify-center gap-1 h-6">
                        <span className="w-1 bg-rose-500 rounded-full animate-wave h-3" style={{ animationDelay: '0.1s' }} />
                        <span className="w-1 bg-rose-500 rounded-full animate-wave h-5" style={{ animationDelay: '0.3s' }} />
                        <span className="w-1 bg-rose-500 rounded-full animate-wave h-6" style={{ animationDelay: '0.2s' }} />
                        <span className="w-1 bg-rose-500 rounded-full animate-wave h-4" style={{ animationDelay: '0.4s' }} />
                        <span className="w-1 bg-rose-500 rounded-full animate-wave h-5" style={{ animationDelay: '0.15s' }} />
                      </div>
                      
                      <div className="h-4 w-px bg-rose-200" />
                      
                      <div className="flex items-center gap-2">
                         <span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" />
                         <span className="text-rose-700 text-sm font-semibold tracking-wider font-mono">
                           Recording: {formatTime(recordingSeconds)}
                         </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 w-full max-w-md">
                      <button
                        type="button"
                        onClick={cancelVoiceRecording}
                        className="flex-1 py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 active:bg-slate-350 text-slate-700 font-bold text-sm transition-all border border-slate-200 active:scale-95 text-center flex items-center justify-center gap-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={stopVoiceRecording}
                        disabled={aiTyping}
                        className="flex-[2] py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-750 active:bg-indigo-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none text-white font-bold text-sm shadow-md shadow-indigo-600/10 transition-all active:scale-95 text-center flex items-center justify-center gap-2"
                      >
                        <Send className="h-4 w-4" />
                        <span>Stop & Submit</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    {voiceWarning && (
                      <p className="text-rose-500 text-xs font-semibold bg-rose-50 border border-rose-100 rounded-xl px-3 py-1.5 animate-fade-in">
                        {voiceWarning}
                      </p>
                    )}
                    <button
                      onClick={startVoiceRecording}
                      disabled={aiTyping}
                      className="h-16 w-16 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white flex items-center justify-center shadow-lg shadow-indigo-600/25 active:scale-95 transition-all"
                    >
                      <Mic className="h-6 w-6" />
                    </button>
                    <p className="text-slate-400 text-xs font-semibold tracking-wide">
                      Click to speak your answer
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
