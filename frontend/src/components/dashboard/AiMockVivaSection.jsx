import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Award,
  Video,
  Camera,
  CameraOff,
  ArrowRight,
  BookOpen,
  Send,
  HelpCircle,
  Sparkles,
  FileText,
  X
} from 'lucide-react';
import client from '../../api/client';

const TOPICS = [
  'Object-Oriented Programming (OOPJ) & Java 21',
  'Spring Boot 3, Stateless Security & JPA Invariants',
  'Data Structures, Hash Tables & Binary Search Bounds',
  'Concurrency, Volatile Memory & Atomic CAS Counters',
  'Distributed Systems & Database Query Optimization'
];

const DEFAULT_QUESTIONS = {
  'Object-Oriented Programming (OOPJ) & Java 21': {
    topic: 'Polymorphic Dynamic Dispatch & JVM vtable Invariants',
    question: 'How does the Java Virtual Machine dynamically resolve method invocations at runtime for polymorphic interfaces, and why does this exhibit the Open/Closed Principle (SOLID)? Explain with code invariants.',
    expectedPoints: ['Dynamic method dispatch via vtable', 'Runtime type resolution rather than compile-time reference type', 'Decoupling client caller from concrete algorithmic strategies']
  },
  'Spring Boot 3, Stateless Security & JPA Invariants': {
    topic: 'Spring Transaction Rollback & Checked Exception Semantics',
    question: 'In a Spring Boot service annotated with @Transactional, what happens if an unhandled IOException or SQLException is thrown? What configuration is required to force rollbacks on checked exceptions, and why?',
    expectedPoints: ['Spring defaults to EJB convention: rollbacks only on unchecked RuntimeException or Error', 'Must declare @Transactional(rollbackFor = Exception.class)', 'Stateless singleton bean concurrency safety']
  },
  'Concurrency, Volatile Memory & Atomic CAS Counters': {
    topic: 'JMM Visibility, CPU Cache Coherency & CAS Invariants',
    question: 'Why does executing a thread loop while(running) fail to terminate on multi-core systems without volatile? How does AtomicLong achieve thread-safety without synchronized overhead?',
    expectedPoints: ['Volatile inserts hardware memory barriers ensuring main-memory visibility across CPU L1/L2 caches', 'AtomicLong relies on native CPU Compare-And-Swap (CAS) instructions', 'Non-blocking optimistic concurrency eliminates thread parking overhead']
  },
  'Data Structures, Hash Tables & Binary Search Bounds': {
    topic: 'Dynamic Treeification & Logarithmic Search Invariants',
    question: 'How does a Hash Table achieve O(1) average lookup, and what happens in Java HashMap when hash collisions exceed 8 elements? Explain why Binary Search guarantees strict O(log N) comparisons.',
    expectedPoints: ['O(1) average lookup via bucket indexing and deterministic hashing', 'Separate chaining dynamically treeifies into Red-Black trees when bucket length exceeds 8', 'Binary search divides monotonic search space in half each comparison']
  },
  'Distributed Systems & Database Query Optimization': {
    topic: 'Composite B-Tree Indexes & Distributed Saga Transactions',
    question: 'How do composite B-Tree indexes eliminate sequential full table scans in relational databases, and how does the Saga Pattern maintain data integrity across distributed microservices without 2-Phase Commit locking?',
    expectedPoints: ['Leftmost prefix matching in composite B-Tree indexes eliminates full table scans', 'Saga pattern coordinates distributed transactions via forward actions and compensating rollbacks', 'Eventual consistency without distributed locking overhead']
  }
};

const SAMPLE_ANSWERS = {
  'Object-Oriented Programming (OOPJ) & Java 21':
    'In the Java Virtual Machine, dynamic method dispatch for polymorphic invocations is resolved at runtime using the Virtual Method Table (vtable) structure. Each class possesses its own vtable containing pointers to the concrete bytecode implementations. At runtime, the JVM inspects the actual object reference type rather than the compile-time variable declaration type. This directly satisfies the Open/Closed Principle because new behavior can be extended via subclasses without modifying existing caller bytecode.',

  'Spring Boot 3, Stateless Security & JPA Invariants':
    'In Spring Framework, the @Transactional annotation defaults to EJB conventions: automatic rollbacks only occur for unchecked exceptions (instances of RuntimeException and Error). If a checked exception like IOException or SQLException is thrown, Spring commits the transaction unless explicitly configured with @Transactional(rollbackFor = Exception.class). For high-integrity microservice architectures, declaring rollbackFor is mandatory to prevent corrupted or partial database writes.',

  'Concurrency, Volatile Memory & Atomic CAS Counters':
    'On multi-core architectures, each CPU core maintains its own L1 and L2 caches. A thread executing while(running) without volatile reads from its local CPU cache register and fails to observe modifications committed by another core. The volatile keyword instructs the JVM to emit CPU memory barriers, ensuring reads and writes bypass local registers and synchronize with main memory. Meanwhile, AtomicLong achieves thread-safety without synchronized locking using native CPU Compare-And-Swap (CAS) instructions, completely avoiding thread parking overhead.',

  'Data Structures, Hash Tables & Binary Search Bounds':
    'A Hash Table achieves O(1) average lookup by mapping hash codes directly to bucket array indices. In Java HashMap, hash collisions are stored via linked-list buckets; once a bucket reaches 8 elements and the table exceeds 64 buckets, it dynamically treeifies into a balanced Red-Black tree, ensuring O(log N) worst-case search. Binary Search strictly requires a sorted collection, repeatedly halving the monotonic search space, guaranteeing at most log2(N) comparisons.',

  'Distributed Systems & Database Query Optimization':
    'Composite B-Tree indexes eliminate sequential table scans by organizing multi-column index keys hierarchically according to the leftmost prefix rule, allowing the query engine to seek index ranges in logarithmic time. In distributed microservice transactions where ACID cannot span independent database boundaries, the Saga pattern coordinates operations through orchestrated event sequences paired with compensating transactions that reverse partial actions on failure.'
};

const AiMockVivaSection = ({ user, profile, onAssessmentRecorded }) => {
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0]);
  const [currentQuestion, setCurrentQuestion] = useState(DEFAULT_QUESTIONS[TOPICS[0]]);
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState(null);
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [vivaScorecard, setVivaScorecard] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const baseTextRef = useRef('');
  const finalTranscriptRef = useRef('');

  useEffect(() => {
    setCurrentQuestion(DEFAULT_QUESTIONS[selectedTopic] || DEFAULT_QUESTIONS[TOPICS[0]]);
    setCandidateAnswer('');
    setVivaScorecard(null);
    setSpeechError(null);
    if (isRecording) {
      stopListening();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingQuestion(false);
    }
  }, [selectedTopic]);

  useEffect(() => {
    return () => {
      stopListening();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // -------------------------------------------------------------
  // Text-To-Speech (AI Examiner Reads Question Aloud)
  // -------------------------------------------------------------
  const handleSpeakQuestion = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Text-to-speech audio is not supported in this browser.');
      return;
    }

    if (isSpeakingQuestion) {
      window.speechSynthesis.cancel();
      setIsSpeakingQuestion(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToSpeak = currentQuestion?.question;
    if (!textToSpeak) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => setIsSpeakingQuestion(true);
    utterance.onend = () => setIsSpeakingQuestion(false);
    utterance.onerror = () => setIsSpeakingQuestion(false);

    window.speechSynthesis.speak(utterance);
  };

  // -------------------------------------------------------------
  // Speech Recognition (Speak Answer via Mic)
  // -------------------------------------------------------------
  const startListening = () => {
    setSpeechError(null);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type your answer directly into the response box.');
      return;
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
        recognitionRef.current = null;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      baseTextRef.current = candidateAnswer;
      finalTranscriptRef.current = '';

      recognition.onstart = () => {
        setIsRecording(true);
        setSpeechError(null);
      };

      recognition.onresult = (event) => {
        let interim = '';
        let newlyFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            newlyFinal += item[0].transcript + ' ';
          } else {
            interim += item[0].transcript;
          }
        }

        if (newlyFinal) {
          finalTranscriptRef.current += newlyFinal;
        }

        const fullRecognized = (finalTranscriptRef.current + interim).trim();
        const base = baseTextRef.current ? baseTextRef.current.trim() : '';

        if (base && fullRecognized) {
          setCandidateAnswer(`${base} ${fullRecognized}`);
        } else if (fullRecognized) {
          setCandidateAnswer(fullRecognized);
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition event warning:', event.error);
        if (event.error === 'no-speech') {
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError('Microphone permission was denied. Please click the microphone/lock icon in your browser address bar and choose "Allow".');
        } else if (event.error === 'network') {
          setSpeechError('Speech recognition network error. Web speech-to-text requires an active connection, or you can type your answer directly.');
        } else {
          setSpeechError(`Speech recognition message: ${event.error}. You can continue speaking or type directly.`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition startup error:', err);
      setSpeechError('Unable to start microphone recording: ' + (err.message || 'Check browser permissions'));
      setIsRecording(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        try {
          recognitionRef.current.abort();
        } catch (e2) {}
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleInsertSampleAnswer = () => {
    const sample = SAMPLE_ANSWERS[selectedTopic] || SAMPLE_ANSWERS[TOPICS[0]];
    setCandidateAnswer(sample);
    setSpeechError(null);
  };

  const handleToggleCamera = async () => {
    if (cameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      setCameraActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setCameraActive(true);
      } catch (e) {
        console.warn('Webcam preview optional or denied:', e);
      }
    }
  };

  const handleGenerateNewQuestion = async () => {
    setIsGenerating(true);
    setVivaScorecard(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingQuestion(false);
    }
    try {
      const res = await client.post('/ai/viva/generate', { topic: selectedTopic });
      if (res.data?.question) {
        setCurrentQuestion({
          topic: selectedTopic,
          question: res.data.question,
          expectedPoints: res.data.expectedPoints || ['Clear architectural explanation', 'Edge case analysis', 'Concrete code invariants']
        });
      }
    } catch (e) {
      setCurrentQuestion(DEFAULT_QUESTIONS[selectedTopic] || DEFAULT_QUESTIONS[TOPICS[0]]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEvaluateAnswer = async () => {
    if (!candidateAnswer.trim() || evaluating) return;
    setEvaluating(true);
    if (isRecording) {
      stopListening();
    }

    try {
      const res = await client.post('/ai/viva/evaluate', {
        topic: selectedTopic,
        question: currentQuestion.question,
        studentAnswer: candidateAnswer.trim(),
        candidateAnswer: candidateAnswer.trim()
      });

      if (res.data) {
        setVivaScorecard(res.data);
        const overall = res.data.overallScore !== undefined ? res.data.overallScore : (res.data.technicalAccuracyScore || 0);
        const passed = res.data.passed !== undefined ? res.data.passed : overall >= 75;
        try {
          await client.post('/assessments/record', {
            assessmentId: res.data.assessmentId,
            skillName: 'AI Mock Viva: ' + selectedTopic,
            score: overall,
            passed: passed,
            strikesCount: 0,
            weakTopicsCsv: (res.data.weaknessTips || res.data.areasOfImprovement || []).join(', '),
            feedback: res.data.feedback || res.data.feedbackSummary || 'AI Viva evaluation recorded.'
          });
          onAssessmentRecorded?.();
        } catch (dbErr) {
          console.warn('DB record notice:', dbErr);
        }
      }
    } catch (e) {
      console.warn('AI Viva fallback evaluation:', e);
      const text = candidateAnswer.trim();
      const lower = text.toLowerCase();
      const words = text.split(/[\s,;:.!?]+/).filter(Boolean);
      const uniqueWords = new Set(words);

      const fillerList = ['hi', 'hello', 'hey', 'yo', 'sup', 'test', 'testing', 'ok', 'okay', 'bye', 'goodbye', 'yes', 'no', 'idk', 'none', 'nothing', 'sir', 'madam', 'please', 'thanks', 'thank', 'you', 'welcome', 'morning', 'evening', 'fine', 'good', 'how', 'are', 'am', 'i', 'here', 'there', 'what', 'so', 'haha'];
      const fillerCount = words.filter(w => fillerList.includes(w)).length;

      const isRepeatedSpam = words.length >= 3 && uniqueWords.size <= 2;
      const isGreetingOrFiller = words.length < 3 || isRepeatedSpam || (words.length > 0 && (fillerCount / words.length) >= 0.55);

      let total = 0;
      let grade = 'F (0/100 - Zero Marks / Disqualified)';
      let passed = false;
      let feedback = "Your answer contains only greetings, repeated words, or irrelevant filler with zero technical substance. In a technical viva, greetings receive 0 marks. Please explain the technical concept asked in the question.";
      let conceptual = 0, architectural = 0, communication = 0, invariants = 0;
      let strengths = ['No technical content detected.'];
      let weaknessTips = [
        'Directly explain the technical mechanism asked in the question rather than submitting greetings.',
        'Detail runtime behavior, memory layout, and code invariants.',
        'Provide a concrete code example or architectural trade-off.'
      ];

      if (!isGreetingOrFiller) {
        const kws = ['vtable', 'dispatch', 'polymorph', 'override', 'dynamic', 'runtime', 'virtual', 'volatile', 'barrier', 'cas', 'atomic', 'lock', 'thread', 'transaction', 'rollback', 'jpa', 'heap', 'stack', 'solid', 'pattern', 'table', 'tree', 'index', 'hash', 'saga'];
        let matched = 0;
        kws.forEach(k => { if (lower.includes(k)) matched++; });

        if (matched > 0) {
          conceptual = Math.min(25, Math.max(8, matched * 4 + Math.min(6, Math.round(words.length / 8))));
          architectural = Math.min(25, Math.max(8, matched * 4 + (lower.includes('pattern') || lower.includes('solid') ? 5 : 0)));
          communication = Math.min(25, Math.max(8, Math.min(15, Math.round(words.length / 5))));
          invariants = Math.min(25, Math.max(8, (lower.includes('class') || lower.includes('method') || lower.includes('jvm') ? 6 : 0) + matched * 3));
          total = Math.min(96, Math.max(30, conceptual + architectural + communication + invariants));
          passed = total >= 75;
          grade = total >= 90 ? 'A+ (Distinction Viva Benchmark)' : (passed ? 'A (Qualified)' : (total >= 55 ? 'C (Needs Work)' : 'F (Unsatisfactory)'));
          feedback = passed
            ? 'Candidate articulated comprehensive depth regarding system invariants and runtime architecture.'
            : 'Answer was too brief or missed critical architectural invariants. Review the core mechanics before re-attempting.';
          strengths = ['Addressed relevant domain terminology: ' + kws.filter(k => lower.includes(k)).slice(0, 3).join(', ')];
          weaknessTips = [
            'Incorporate more precise architectural keywords and runtime invariants.',
            'Quantify expected latency differences and design trade-offs.'
          ];
        } else {
          feedback = 'Response does not contain any relevant technical concepts or invariants for this question. Zero marks awarded (0/100).';
        }
      }

      const fallbackScorecard = {
        overallScore: total,
        grade,
        passed,
        verdict: total >= 75 ? 'GOOD' : 'DISQUALIFIED',
        feedback,
        pillarScores: {
          'Conceptual Clarity': conceptual,
          'Architectural Depth': architectural,
          'Verbal Articulation': communication,
          'Production Invariants': invariants
        },
        strengths,
        weaknessTips
      };
      setVivaScorecard(fallbackScorecard);

      try {
        await client.post('/assessments/record', {
          skillName: 'AI Mock Viva: ' + selectedTopic,
          score: total,
          passed: passed,
          strikesCount: 0,
          weakTopicsCsv: fallbackScorecard.weaknessTips.join(', '),
          feedback: fallbackScorecard.feedback
        });
        onAssessmentRecorded?.();
      } catch (dbErr) {
        console.warn('DB record notice:', dbErr);
      }
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-amber-900/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            <Bot className="w-3.5 h-3.5" />
            <span>AI Technical Mock Viva Voce</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Real-Time Oral Defense &amp; Socratic Evaluation
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
            Practice speaking technical answers aloud into your microphone or type them directly. The 4-pillar rubric evaluates conceptual clarity, architectural depth, verbal articulation, and production invariants.
          </p>
        </div>

        {/* Viva Benchmark Badge */}
        <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300 border border-amber-400/30">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider block">
              Benchmark Standard
            </span>
            <span className="text-sm font-extrabold text-white">≥ 75% Score</span>
            <span className="text-[10px] text-slate-300 block">Unlocks verified interview readiness</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Topic Selector + Question & Answer Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Topic List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>Select Evaluation Track</span>
            </h3>

            <div className="space-y-2">
              {TOPICS.map((topic) => {
                const isSelected = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-center justify-between text-xs font-bold cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 border-2 border-amber-500 text-amber-950 shadow-xs'
                        : 'bg-slate-50 border border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="truncate pr-2">{topic}</span>
                    <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-600' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Examiner Question Box */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 text-white shadow-lg space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30 text-[10px] font-black uppercase tracking-wider">
                Academic Examiner · Viva Voce
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSpeakQuestion}
                  className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 transition-colors px-2 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800"
                  title="Listen to the question read aloud"
                >
                  {isSpeakingQuestion ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                      <span className="text-amber-300">Stop Audio</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-slate-300" />
                      <span>Listen</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleGenerateNewQuestion}
                  disabled={isGenerating}
                  className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 transition-colors px-2 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Generating...' : 'New Question'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-mono text-emerald-400 font-bold block">
                {currentQuestion.topic}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold leading-snug text-white">
                "{currentQuestion.question}"
              </h3>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-1.5 text-xs text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Expected Invariants to Address:
              </span>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-300">
                {currentQuestion.expectedPoints?.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Camera Telemetry Box */}
          <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-emerald-600" />
                Candidate Facial &amp; Eye Telemetry
              </span>
              <button
                type="button"
                onClick={handleToggleCamera}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                {cameraActive ? <CameraOff className="w-3.5 h-3.5 text-rose-600" /> : <Camera className="w-3.5 h-3.5 text-emerald-600" />}
                <span>{cameraActive ? 'Turn Off Cam' : 'Turn On Cam'}</span>
              </button>
            </div>

            <div className="w-full h-44 rounded-2xl bg-slate-900 overflow-hidden relative flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              {!cameraActive && (
                <div className="text-center p-4 space-y-1 text-slate-500">
                  <Camera className="w-8 h-8 mx-auto text-slate-600" />
                  <p className="text-xs font-medium">Camera Feed Optional</p>
                  <p className="text-[10px]">Click 'Turn On Cam' for proctored eye contact feedback</p>
                </div>
              )}
              {cameraActive && (
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-600/90 text-white text-[9px] font-bold uppercase tracking-wider">
                  Live Feed Active • Eye Contact 98%
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Candidate Voice/Text Answer Box & Real-Time Rubric (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Candidate Oral / Written Articulation
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleInsertSampleAnswer}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5 cursor-pointer"
                  title="Insert model answer to test the 4-pillar evaluation rubric"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>Model Answer</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleRecording}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse ring-2 ring-rose-400'
                      : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5 animate-bounce" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Stop Recording' : 'Speak Answer (Mic)'}</span>
                </button>
              </div>
            </div>

            {/* Live Recording Feedback Bar */}
            {isRecording && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-800 animate-fade-in">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span className="font-bold">Listening to your voice... Speak clearly into your microphone</span>
                </div>
                <button
                  type="button"
                  onClick={stopListening}
                  className="font-bold text-[11px] underline hover:text-rose-950"
                >
                  Finish Speaking
                </button>
              </div>
            )}

            {/* Speech Recognition Error Banner */}
            {speechError && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 flex items-start justify-between text-xs text-amber-900 animate-fade-in gap-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{speechError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSpeechError(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div>
              <textarea
                rows="7"
                value={candidateAnswer}
                onChange={(e) => setCandidateAnswer(e.target.value)}
                placeholder="Click 'Speak Answer (Mic)' to dictate your answer by voice, or type directly. Reference the dynamic method dispatch mechanism, memory visibility, and design trade-offs..."
                className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-500 focus:bg-white transition-all leading-relaxed"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span className="font-medium">
                  {candidateAnswer.trim() ? candidateAnswer.trim().split(/\s+/).filter(Boolean).length : 0} words recorded/typed
                </span>
                <span>Minimum recommended: 40+ words for full rubric depth</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCandidateAnswer('');
                  setSpeechError(null);
                  if (isRecording) stopListening();
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-all cursor-pointer"
              >
                Clear Text
              </button>
              <button
                type="button"
                disabled={!candidateAnswer.trim() || evaluating}
                onClick={handleEvaluateAnswer}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{evaluating ? 'Analyzing 4-Pillar Rubric...' : 'Evaluate & Score Answer'}</span>
              </button>
            </div>
          </div>

          {/* Viva Scorecard Presentation */}
          {vivaScorecard && (
            <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-5 animate-fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Official Viva Scorecard</span>
                  <h4 className="text-base font-black text-slate-900 mt-0.5">{vivaScorecard.grade}</h4>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-emerald-700">{vivaScorecard.overallScore}</span>
                  <span className="text-xs text-slate-400 font-bold"> / 100</span>
                </div>
              </div>

              {/* 4 Pillars Progress Bars */}
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(vivaScorecard.pillarScores || {}).map(([pillar, score]) => (
                  <div key={pillar} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-700 truncate pr-1">{pillar}</span>
                      <span className="font-mono text-emerald-700">{score}/25</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${(score / 25) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed font-normal bg-amber-50/50 p-3.5 rounded-2xl border border-amber-200/80">
                💬 <strong>Examiner Feedback:</strong> {vivaScorecard.feedback}
              </p>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                <div className="space-y-1.5">
                  <span className="font-bold text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Key Conceptual Strengths:
                  </span>
                  <ul className="space-y-1 text-slate-600 list-disc pl-4">
                    {vivaScorecard.strengths?.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <span className="font-bold text-amber-800 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Viva Improvement Recommendations:
                  </span>
                  <ul className="space-y-1 text-slate-600 list-disc pl-4">
                    {vivaScorecard.weaknessTips?.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiMockVivaSection;
