import React, { useState, useCallback, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    BookOpen, ChevronLeft, ChevronRight, CheckCircle2,
    Clock, FileText, Download, PlayCircle, ExternalLink
} from 'lucide-react';
import './LearningRoom.css';
import { getCompletedLessons, markLessonComplete, unmarkLessonComplete } from '../utils/progress';

// ── Mock curriculum data ─────────────────────────────────────
const CURRICULUM = [
    {
        id: 'm1', title: 'Module 1: Foundations of Soft Computing',
        lessons: [
            { id: 'l1',  title: 'Welcome & Course Roadmap',                   duration: '4:20',  videoId: 'dQw4w9WgXcQ' },
            { id: 'l2',  title: 'Introduction to Soft Computing',              duration: '11:35', videoId: 'oHg5SJYRHA0' },
            { id: 'l3',  title: 'Crisp vs Fuzzy Sets — Core Differences',     duration: '14:10', videoId: 'ZZ5LpwO-An4' },
        ]
    },
    {
        id: 'm2', title: 'Module 2: Neural Networks & Backpropagation',
        lessons: [
            { id: 'l4',  title: 'Biological vs Artificial Neurons',           duration: '12:05', videoId: '4Gac5I64LM4' },
            { id: 'l5',  title: 'Perceptron Learning Rule',                   duration: '15:40', videoId: 'ntKn5TPHHAk' },
            { id: 'l6',  title: 'Backpropagation Algorithm — Derivation',     duration: '22:18', videoId: 'IHZwWFHWa-w' },
            { id: 'l7',  title: 'Implementing MLP from Scratch (Python)',     duration: '27:55', videoId: 'aircAruvnKk' },
        ]
    },
    {
        id: 'm3', title: 'Module 3: Theory of Computation',
        lessons: [
            { id: 'l8',  title: 'DFA — Definition & Construction',            duration: '16:30', videoId: 'Qa6csfkK7_I' },
            { id: 'l9',  title: 'NFA to DFA Conversion — Subset Construction', duration: '19:45', videoId: 'i-fk9o46oVY' },
            { id: 'l10', title: 'Regular Expressions to NFA (Thompson)',       duration: '17:20', videoId: 'vhiiia1_hC4' },
            { id: 'l11', title: 'Context-Free Grammars & Parse Trees',        duration: '21:00', videoId: '7d7cFIcz3-A' },
        ]
    },
];

// Flat list of all lessons, in order
const ALL_LESSONS = CURRICULUM.flatMap(m =>
    m.lessons.map(l => ({ ...l, moduleTitle: m.title }))
);

// ── Overview tab content (swaps per lesson) ──────────────────
const OVERVIEW_CONTENT = {
    l1: {
        heading: 'Welcome & Course Roadmap',
        intro: `Welcome to Mastering Soft Computing & Neural Networks — one of the most in-demand
                disciplines in modern computer science. This lesson gives you a bird's-eye view of
                what we'll cover over the next 18+ hours.`,
        sections: [
            { title: '🗺️ What You Will Learn', items: ['Fuzzy Logic and fuzzy set mathematics', 'Multi-Layer Perceptrons and backpropagation', 'Genetic Algorithms and evolutionary computing', 'Practical Python implementations of every concept', 'Theory of Computation foundations (DFAs, NFAs, PDAs)'] },
            { title: '✅ Prerequisites', items: ['Basic Python programming (OOP is a bonus)', 'Undergraduate discrete mathematics', 'High-school calculus — partial derivatives help'] },
        ],
        quote: '"Soft computing differs from conventional computing in that, unlike hard computing, it is tolerant of imprecision, uncertainty and partial truth." — Lotfi A. Zadeh',
        formula: null,
    },
    l6: {
        heading: 'Backpropagation Algorithm — Derivation',
        intro: `Backpropagation is the engine behind all modern deep learning. In this lesson we
                rigorously derive the weight update rule using the chain rule of calculus and implement
                it from scratch without any machine-learning frameworks.`,
        sections: [
            { title: '🧮 Key Concepts Covered', items: ['Forward pass: computing layer activations', 'Loss functions: MSE and cross-entropy', 'Chain rule of calculus applied to layered functions', 'Gradient descent and the learning rate hyperparameter', 'Vanishing gradient problem — causes and solutions'] },
            { title: '📌 Common Mistakes', items: ['Forgetting to zero-out gradients each epoch', 'Using the wrong activation derivative', 'Learning rate too high causing divergence', 'Not normalising input features'] },
        ],
        quote: '"Backpropagation is just the chain rule of calculus, applied very efficiently across the computation graph."',
        formula: 'ΔW = -η × (∂E/∂W)    where E = ½Σ(target - output)²',
    },
    l9: {
        heading: 'NFA to DFA Conversion — Subset Construction',
        intro: `Non-deterministic Finite Automata (NFAs) are theoretically equivalent to DFAs,
                but expressively richer to design. The Subset Construction algorithm mechanically
                converts any NFA into an equivalent DFA — mastering this unlocks lexer design,
                regex engines, and compiler front-ends.`,
        sections: [
            { title: '🔑 Algorithm Steps', items: ['Compute ε-closure of the start state', 'Create the DFA start state from that ε-closure', 'For each unprocessed DFA state and each symbol, compute the move + ε-closure', 'Repeat until no new DFA states are generated', 'Mark DFA states containing NFA accept states as accepting'] },
            { title: '⚠️ Watch Out For', items: ['Exponential blowup: 2ⁿ DFA states worst-case for an n-state NFA', 'ε-transitions must be chased before and after each move', 'Dead (trap) states should still be included for completeness'] },
        ],
        quote: '"Every NFA has an equivalent DFA — but the DFA may be exponentially larger."',
        formula: 'ε-closure(T) = { q | q reachable from T using only ε-transitions }',
    },
};

const getOverview = (lessonId) =>
    OVERVIEW_CONTENT[lessonId] || OVERVIEW_CONTENT['l1'];

// ── Resources per lesson ─────────────────────────────────────
const RESOURCES = [
    { icon: '📄', label: 'Lecture Slides (PDF)', sub: '2.4 MB · 48 pages', bg: '#1D4ED8', href: '#' },
    { icon: '📓', label: 'Jupyter Notebook — Code Along', sub: 'Python 3.10 · GitHub Repo', bg: '#059669', href: '#' },
    { icon: '🔗', label: 'Paper: Rumelhart et al., 1986', sub: 'Original Backpropagation Paper', bg: '#7C3AED', href: 'https://www.nature.com/articles/323533a0' },
    { icon: '💡', label: 'Explainer: Visual Backprop', sub: '3Blue1Brown — YouTube', bg: '#D97706', href: 'https://www.youtube.com/watch?v=Ilg3gGewQ5U' },
];

// ── Component ────────────────────────────────────────────────
const LearningRoom = () => {
    const { courseId }   = useParams();                   // e.g. 'p1', 'p2'
    const storageKey     = courseId || 'default_course';  // key for localStorage

    const [activeLessonId, setActiveLessonId] = useState(ALL_LESSONS[0].id);
    // Load persisted completions from localStorage on mount
    const [completed, setCompleted] = useState(() => getCompletedLessons(storageKey));
    const [activeTab,  setActiveTab] = useState('overview');
    const [notes,      setNotes]     = useState('');
    const [notesSaved, setNotesSaved]= useState(false);
    const [toast,      setToast]     = useState(null);

    const currentIndex   = ALL_LESSONS.findIndex(l => l.id === activeLessonId);
    const currentLesson  = ALL_LESSONS[currentIndex];
    const prevLesson     = ALL_LESSONS[currentIndex - 1] ?? null;
    const nextLesson     = ALL_LESSONS[currentIndex + 1] ?? null;
    const moduleForLesson = id => CURRICULUM.find(m => m.lessons.some(l => l.id === id));
    const completedCount = completed.size;
    const progressPct    = Math.round((completedCount / ALL_LESSONS.length) * 100);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 2800);
    };

    // ── Mark complete + auto-advance ─────────────────────────
    const handleComplete = useCallback(() => {
        const alreadyDone = completed.has(activeLessonId);
        let updated;
        if (alreadyDone) {
            updated = unmarkLessonComplete(storageKey, activeLessonId);
        } else {
            updated = markLessonComplete(storageKey, activeLessonId);
        }
        setCompleted(new Set(updated));

        if (!alreadyDone) {
            showToast('✓ Lesson completed!');
            if (nextLesson) {
                setTimeout(() => {
                    setActiveLessonId(nextLesson.id);
                    setActiveTab('overview');
                }, 900);
            } else {
                showToast('🎉 You completed the entire course!');
            }
        }
    }, [activeLessonId, completed, nextLesson, storageKey]);

    const handleSaveNotes = () => {
        setNotesSaved(true);
        showToast('📝 Notes saved!');
        setTimeout(() => setNotesSaved(false), 2000);
    };

    const overview = getOverview(currentLesson.id);
    const isCompleted = completed.has(activeLessonId);

    return (
        <div className="lr-root">
            {/* ── Top Bar ──────────────────────────────────── */}
            <header className="lr-topbar">
                <Link to="/student/catalog" className="lr-topbar-brand">
                    <BookOpen size={20} /> EduHub
                </Link>
                <span className="lr-topbar-course">
                    {moduleForLesson(activeLessonId)?.title}
                </span>
                <div className="lr-topbar-right">
                    <div className="lr-progress-chip">
                        {completedCount}/{ALL_LESSONS.length} lessons
                        <div className="lr-progress-chip-fill">
                            <div className="lr-progress-chip-fill-bar" style={{ width: `${progressPct}%` }} />
                        </div>
                        {progressPct}%
                    </div>
                    <button className="lr-back-btn" onClick={() => window.history.back()}>← Back</button>
                </div>
            </header>

            {/* ── Main Content ─────────────────────────────── */}
            <main className="lr-main">
                {/* Video Player */}
                <div className="lr-video-wrap">
                    <iframe
                        key={currentLesson.videoId}
                        src={`https://www.youtube.com/embed/${currentLesson.videoId}?autoplay=0&rel=0&modestbranding=1`}
                        title={currentLesson.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                </div>

                {/* Lesson Title & Meta */}
                <div className="lr-video-meta">
                    <div className="lr-lesson-number">
                        Lesson {currentIndex + 1} of {ALL_LESSONS.length}
                    </div>
                    <h1 className="lr-lesson-title">{currentLesson.title}</h1>
                    <div className="lr-lesson-meta">
                        <span className="lr-meta-chip"><Clock size={13} /> {currentLesson.duration}</span>
                        <span className="lr-meta-chip"><PlayCircle size={13} /> Video Lecture</span>
                        {isCompleted && <span className="lr-meta-chip" style={{ color: '#10B981' }}><CheckCircle2 size={13} /> Completed</span>}
                    </div>
                </div>

                {/* Action Row: Prev / Next / Complete */}
                <div className="lr-action-row">
                    <div className="lr-nav-btns">
                        <button
                            className="lr-nav-btn"
                            disabled={!prevLesson}
                            onClick={() => { setActiveLessonId(prevLesson.id); setActiveTab('overview'); }}
                        >
                            <ChevronLeft size={15} /> Previous
                        </button>
                        <button
                            className="lr-nav-btn"
                            disabled={!nextLesson}
                            onClick={() => { setActiveLessonId(nextLesson.id); setActiveTab('overview'); }}
                        >
                            Next <ChevronRight size={15} />
                        </button>
                    </div>
                    <button
                        className={`lr-complete-btn ${isCompleted ? 'completed' : ''}`}
                        onClick={handleComplete}
                    >
                        <CheckCircle2 size={17} />
                        {isCompleted ? 'Completed ✓' : 'Mark as Complete'}
                    </button>
                </div>

                {/* Tab Navigation */}
                <nav className="lr-tabs">
                    {['overview', 'notes', 'resources'].map(t => (
                        <button
                            key={t}
                            className={`lr-tab ${activeTab === t ? 'active' : ''}`}
                            onClick={() => setActiveTab(t)}
                        >
                            {t === 'overview' ? '📖 Overview' : t === 'notes' ? '📝 Notes' : '📦 Resources'}
                        </button>
                    ))}
                </nav>

                {/* Tab Bodies */}
                <div className="lr-tab-content">

                    {/* ── OVERVIEW ──────────────────────── */}
                    {activeTab === 'overview' && (
                        <div className="lr-overview">
                            <h2>{overview.heading}</h2>
                            <p>{overview.intro}</p>

                            {overview.formula && (
                                <div className="lr-formula">{overview.formula}</div>
                            )}

                            {overview.sections.map((sec, i) => (
                                <div key={i}>
                                    <h3>{sec.title}</h3>
                                    <ul>
                                        {sec.items.map((item, j) => <li key={j}>{item}</li>)}
                                    </ul>
                                </div>
                            ))}

                            {overview.quote && (
                                <div className="lr-key-point">
                                    <p>{overview.quote}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── NOTES ─────────────────────────── */}
                    {activeTab === 'notes' && (
                        <div className="lr-notes">
                            <h3 style={{ color: '#E2E8F0', marginBottom: '0.75rem', fontSize: '1rem' }}>
                                📝 Your notes for: {currentLesson.title}
                            </h3>
                            <textarea
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                placeholder="Write your notes here... ideas, questions, key takeaways."
                            />
                            <button className="lr-notes-save" onClick={handleSaveNotes}>
                                {notesSaved ? '✓ Saved!' : 'Save Notes'}
                            </button>
                            <p className="lr-notes-hint">Notes are saved locally to your browser.</p>
                        </div>
                    )}

                    {/* ── RESOURCES ─────────────────────── */}
                    {activeTab === 'resources' && (
                        <div>
                            <h3 style={{ color: '#E2E8F0', marginBottom: '1rem', fontSize: '1rem' }}>
                                📦 Lesson Resources
                            </h3>
                            <div className="lr-resources">
                                {RESOURCES.map((r, i) => (
                                    <a key={i} href={r.href} target="_blank" rel="noopener noreferrer" className="lr-resource-item">
                                        <div className="lr-resource-icon" style={{ background: r.bg }}>
                                            <span>{r.icon}</span>
                                        </div>
                                        <div className="lr-resource-info">
                                            <h4>{r.label}</h4>
                                            <p>{r.sub}</p>
                                        </div>
                                        <ExternalLink size={14} color="#475569" style={{ marginLeft: 'auto', flexShrink: 0 }} />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </main>

            {/* ── Sidebar: Syllabus ─────────────────────────── */}
            <aside className="lr-sidebar">
                <div className="lr-sidebar-header">
                    Course Content — {ALL_LESSONS.length} lessons
                </div>

                {CURRICULUM.map(mod => (
                    <div key={mod.id} className="lr-module-block">
                        <div className="lr-module-header">
                            {mod.title}
                            <span className="lr-module-count">{mod.lessons.length} lessons</span>
                        </div>
                        {mod.lessons.map(lesson => {
                            const done   = completed.has(lesson.id);
                            const active = lesson.id === activeLessonId;
                            return (
                                <div
                                    key={lesson.id}
                                    className={`lr-lesson-item ${active ? 'active' : ''} ${done ? 'completed' : ''}`}
                                    onClick={() => { setActiveLessonId(lesson.id); setActiveTab('overview'); }}
                                >
                                    <div className="lr-lesson-check">
                                        {done ? <CheckCircle2 size={12} /> : active ? '▶' : ''}
                                    </div>
                                    <div className="lr-lesson-info">
                                        <div className="lr-lesson-name">{lesson.title}</div>
                                        <div className="lr-lesson-dur"><Clock size={10} /> {lesson.duration}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </aside>

            {/* ── Toast ────────────────────────────────────── */}
            <div className={`lr-toast ${toast ? 'show' : ''}`}>{toast}</div>
        </div>
    );
};

export default LearningRoom;
