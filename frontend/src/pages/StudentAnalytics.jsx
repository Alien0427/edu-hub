import React, { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Clock, BookCheck, Flame, TrendingUp, Target } from 'lucide-react';
import { getCourseProgress, getGlobalStats } from '../utils/progress';
import './Analytics.css';

// All course IDs we track + their total lesson counts
const TRACKED_COURSES = { p1: 11, p2: 11, p3: 11 };
const COURSE_IDS      = Object.keys(TRACKED_COURSES);
const TOTAL_LESSONS   = TRACKED_COURSES;

// Course names for the progress table
const COURSE_NAMES = {
    p1: 'Mastering Soft Computing & Neural Networks',
    p2: 'Advanced Theory of Computation: Automata',
    p3: 'Jackson Structured Design Fundamentals',
};

const StudentAnalytics = () => {
    const [stats, setStats] = useState({ totalCompletedLessons: 0, coursesCompleted: 0 });
    const [progressRows, setProgressRows] = useState([]);

    // Read from localStorage (same store LearningRoom writes to)
    useEffect(() => {
        const globalStats = getGlobalStats(COURSE_IDS, TOTAL_LESSONS);
        setStats(globalStats);

        const rows = COURSE_IDS.map(id => ({
            id,
            name: COURSE_NAMES[id],
            pct: getCourseProgress(id, TOTAL_LESSONS[id]),
            totalLessons: TOTAL_LESSONS[id],
        }));
        setProgressRows(rows);
    }, []);

    // Weekly hours — mock data (would come from a study session tracker in prod)
    const weeklyHours = [
        { day: 'Mon', hours: 1.5 }, { day: 'Tue', hours: 2.0 },
        { day: 'Wed', hours: 0.8 }, { day: 'Thu', hours: 3.5 },
        { day: 'Fri', hours: 2.2 }, { day: 'Sat', hours: 4.0 },
        { day: 'Sun', hours: 5.5 },
    ];

    const totalLessons  = Object.values(TOTAL_LESSONS).reduce((a,b) => a+b, 0);
    const overallPct    = totalLessons ? Math.round((stats.totalCompletedLessons / totalLessons) * 100) : 0;

    return (
        <div className="analytics-container">
            <header className="analytics-header">
                <h1>My Learning Progress</h1>
                <p>Completion data is read live from your local learning history.</p>
            </header>

            {/* ── Stat Cards ──────────────────────────────── */}
            <div className="analytics-stats-grid">
                <div className="analytics-stat-card blue">
                    <div className="stat-card-header">
                        <span className="stat-card-title">Lessons Completed</span>
                        <div className="stat-card-icon blue"><Target size={20} /></div>
                    </div>
                    <div className="stat-card-value">{stats.totalCompletedLessons} / {totalLessons}</div>
                    <div className="stat-card-subtext positive">
                        <TrendingUp size={14} /> {overallPct}% overall
                    </div>
                </div>
                <div className="analytics-stat-card green">
                    <div className="stat-card-header">
                        <span className="stat-card-title">Courses Completed</span>
                        <div className="stat-card-icon green"><BookCheck size={20} /></div>
                    </div>
                    <div className="stat-card-value">{stats.coursesCompleted}</div>
                    <div className="stat-card-subtext">
                        {stats.coursesCompleted > 0 ? '🎉 Well done!' : 'Finish a course to see it here'}
                    </div>
                </div>
                <div className="analytics-stat-card orange">
                    <div className="stat-card-header">
                        <span className="stat-card-title">Weekly Study Hours</span>
                        <div className="stat-card-icon orange"><Flame size={20} /></div>
                    </div>
                    <div className="stat-card-value">19.5h</div>
                    <div className="stat-card-subtext positive"><TrendingUp size={14} /> Keep it up!</div>
                </div>
            </div>

            {/* ── Per-Course Progress Table ────────────────── */}
            <div className="analytics-charts-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="chart-card" style={{ padding: '1.5rem' }}>
                    <div className="chart-header" style={{ marginBottom: '1.25rem' }}>
                        <span className="chart-title">Course-by-Course Progress</span>
                    </div>
                    {progressRows.map(row => (
                        <div key={row.id} style={{ marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>{row.name}</span>
                                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: row.pct === 100 ? '#10B981' : '#2563EB' }}>
                                    {row.pct === 100 ? '✅ Done' : `${row.pct}%`}
                                </span>
                            </div>
                            <div style={{ background: '#E5E7EB', borderRadius: '2rem', height: '8px', overflow: 'hidden' }}>
                                <div style={{
                                    width: `${row.pct}%`, height: '100%', borderRadius: '2rem',
                                    background: row.pct === 100
                                        ? 'linear-gradient(90deg,#10B981,#059669)'
                                        : 'linear-gradient(90deg,#2563EB,#7C3AED)',
                                    transition: 'width 0.5s ease'
                                }}/>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
                                {Math.round(row.pct * row.totalLessons / 100)} / {row.totalLessons} lessons
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Weekly Hours Chart ───────────────────────── */}
            <div className="analytics-charts-grid">
                <div className="chart-card">
                    <div className="chart-header">
                        <span className="chart-title">Weekly Learning Hours (Mock)</span>
                    </div>
                    <div className="chart-wrapper">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weeklyHours} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    cursor={{ stroke: '#9CA3AF', strokeWidth: 1, strokeDasharray: '4 4' }} />
                                <Area type="monotone" dataKey="hours" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentAnalytics;
