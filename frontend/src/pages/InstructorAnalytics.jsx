import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, DollarSign, BookOpen, TrendingUp, Star } from 'lucide-react';
import './Instructor.css';

// ── All mock data ─────────────────────────────────────────────
const STATS = { totalRevenue: 18450, totalEnrollments: 3820, activeCourses: 5, avgRating: 4.7 };

const REVENUE_DATA = [
    { month: 'Oct', revenue: 2100 }, { month: 'Nov', revenue: 3400 },
    { month: 'Dec', revenue: 2800 }, { month: 'Jan', revenue: 4200 },
    { month: 'Feb', revenue: 3900 }, { month: 'Mar', revenue: 4650 },
];
const ENROLLMENTS_DATA = [
    { week: 'Week 1', students: 480 }, { week: 'Week 2', students: 820 },
    { week: 'Week 3', students: 640 }, { week: 'Week 4', students: 1180 },
];
const COURSE_SPLIT = [
    { name: 'Soft Computing',    value: 1240, color: '#2563EB' },
    { name: 'Theory of Comp.',   value:  910, color: '#7C3AED' },
    { name: 'Jackson Design',    value:  680, color: '#10B981' },
    { name: 'CSS Architectures', value:  640, color: '#F59E0B' },
    { name: 'Full-Stack React',  value:  350, color: '#EC4899' },
];
const TOP_STUDENTS = [
    { name: 'Ananya Sharma',   courses: 4, progress: 92 },
    { name: 'Rohan Mehta',     courses: 3, progress: 78 },
    { name: 'Priya Rajan',     courses: 4, progress: 95 },
    { name: 'Vikram Nair',     courses: 2, progress: 63 },
    { name: 'Sneha Patel',     courses: 3, progress: 87 },
];

const InstructorAnalytics = () => (
    <div className="analytics-container">
        {/* ── Header ─────────────────────────────────── */}
        <header className="analytics-header">
            <h1>Performance Analytics</h1>
            <p>Monitor your course revenue, student engagement, and ratings.</p>
        </header>

        {/* ── Stat Cards ─────────────────────────────── */}
        <div className="analytics-stats-grid">
            {[
                { label:'Total Revenue (YTD)',    value:`$${STATS.totalRevenue.toLocaleString()}`, icon:<DollarSign size={18}/>, color:'blue',   sub:'+12% this month' },
                { label:'Total Enrollments',      value:STATS.totalEnrollments.toLocaleString(),   icon:<Users size={18}/>,      color:'green',  sub:'Across 5 courses' },
                { label:'Published Courses',      value:STATS.activeCourses,                       icon:<BookOpen size={18}/>,   color:'purple', sub:'1 draft pending'  },
                { label:'Average Rating',         value:`⭐ ${STATS.avgRating}`,                  icon:<Star size={18}/>,       color:'orange', sub:'Top 5% instructor'},
            ].map((s,i) => (
                <div key={i} className="analytics-stat-card">
                    <div className="stat-card-header">
                        <span className="stat-card-title">{s.label}</span>
                        <div className={`stat-card-icon ${s.color}`}>{s.icon}</div>
                    </div>
                    <div className="stat-card-value">{s.value}</div>
                    <div className="stat-card-subtext positive"><TrendingUp size={13}/> {s.sub}</div>
                </div>
            ))}
        </div>

        {/* ── Charts Row 1 ──────────────────────────── */}
        <div className="analytics-charts-grid" style={{ marginBottom:'1.25rem' }}>
            <div className="chart-card">
                <div className="chart-header"><span className="chart-title">Revenue Generated (6 months)</span></div>
                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={REVENUE_DATA} margin={{ top:10, right:20, left:0, bottom:0 }}>
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill:'#6B7280', fontSize:12 }} dy={10}/>
                            <YAxis axisLine={false} tickLine={false} tick={{ fill:'#6B7280', fontSize:12 }} tickFormatter={v=>`$${v}`}/>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                            <Tooltip formatter={v=>[`$${v}`,'Revenue']} cursor={{ fill:'#F3F4F6' }} contentStyle={{ borderRadius:'8px', border:'none', boxShadow:'0 4px 6px rgba(0,0,0,0.1)' }}/>
                            <Bar dataKey="revenue" fill="#2563EB" radius={[4,4,0,0]} barSize={36}/>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="chart-card">
                <div className="chart-header"><span className="chart-title">New Enrollments (This Month)</span></div>
                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={ENROLLMENTS_DATA} margin={{ top:10, right:20, left:0, bottom:0 }}>
                            <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill:'#6B7280', fontSize:12 }} dy={10}/>
                            <YAxis axisLine={false} tickLine={false} tick={{ fill:'#6B7280', fontSize:12 }}/>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                            <Tooltip contentStyle={{ borderRadius:'8px', border:'none', boxShadow:'0 4px 6px rgba(0,0,0,0.1)' }}/>
                            <Line type="monotone" dataKey="students" stroke="#10B981" strokeWidth={4}
                                dot={{ r:6, fill:'#10B981', strokeWidth:2, stroke:'#fff' }} activeDot={{ r:8 }}/>
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* ── Charts Row 2 ──────────────────────────── */}
        <div className="analytics-charts-grid">
            {/* Pie: enrollments by course */}
            <div className="chart-card">
                <div className="chart-header"><span className="chart-title">Enrollments by Course</span></div>
                <div className="chart-wrapper" style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
                    <ResponsiveContainer width="55%" height="100%">
                        <PieChart>
                            <Pie data={COURSE_SPLIT} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                                dataKey="value" paddingAngle={3}>
                                {COURSE_SPLIT.map((c,i) => <Cell key={i} fill={c.color}/>)}
                            </Pie>
                            <Tooltip formatter={(v, n) => [v, n]}/>
                        </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display:'flex', flexDirection:'column', gap:'0.45rem', flex:1 }}>
                        {COURSE_SPLIT.map((c,i) => (
                            <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.78rem', color:'#374151' }}>
                                <div style={{ width:10, height:10, borderRadius:'50%', background:c.color, flexShrink:0 }}/>
                                <span style={{ flex:1, overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}>{c.name}</span>
                                <span style={{ fontWeight:700 }}>{c.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Top Students table */}
            <div className="chart-card">
                <div className="chart-header"><span className="chart-title">Top Active Students</span></div>
                <div style={{ padding:'0 1rem' }}>
                    {TOP_STUDENTS.map((s,i) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.65rem 0', borderBottom:'1px solid #F1F5F9' }}>
                            <div style={{ width:32, height:32, borderRadius:'50%', background:`hsl(${i*60},70%,55%)`, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:800, fontSize:'0.8rem', flexShrink:0 }}>
                                {s.name[0]}
                            </div>
                            <div style={{ flex:1 }}>
                                <div style={{ fontSize:'0.825rem', fontWeight:700, color:'#111827' }}>{s.name}</div>
                                <div style={{ fontSize:'0.72rem', color:'#9CA3AF' }}>{s.courses} courses · {s.progress}% avg</div>
                            </div>
                            <div style={{ width:60, background:'#E5E7EB', height:6, borderRadius:'2rem', overflow:'hidden' }}>
                                <div style={{ width:`${s.progress}%`, height:'100%', background:'#2563EB', borderRadius:'2rem' }}/>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

export default InstructorAnalytics;
