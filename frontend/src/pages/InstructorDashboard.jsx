import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, DollarSign, BookOpen, TrendingUp, Trash2, Eye, Edit3, Star } from 'lucide-react';
import './Instructor.css';

// ── Rich mock data (no backend needed) ─────────────────────────
const MOCK_STATS = {
    totalRevenue:     18450,
    totalEnrollments: 3820,
    activeCourses:    5,
    avgRating:        4.7,
};

const MOCK_COURSES = [
    { id: 'c1', title: 'Mastering Soft Computing & Neural Networks',         status: 'published', students: 1240, price: 69.99,  rating: 4.8, revenue: 5890 },
    { id: 'c2', title: 'Advanced Theory of Computation: Automata',           status: 'published', students:  910, price: 59.99,  rating: 4.7, revenue: 4310 },
    { id: 'c3', title: 'Jackson Structured Design Fundamentals',             status: 'published', students:  680, price: 49.99,  rating: 4.6, revenue: 3020 },
    { id: 'c4', title: 'Modern CSS Architectures: Grid, BEM & Design Tokens',status: 'published', students:  640, price: 89.99,  rating: 4.9, revenue: 3780 },
    { id: 'c5', title: 'Full-Stack React & Node.js: Production Patterns',    status: 'published', students:  350, price: 94.99,  rating: 4.8, revenue: 1450 },
    { id: 'c6', title: 'Cloud & DevOps Fundamentals (Draft)',                status: 'draft',     students:    0, price: 74.99,  rating: null, revenue: 0    },
];

const RECENT_ACTIVITY = [
    { id: 1, type: 'enroll',  text: 'Arjun Singh enrolled in Neural Networks',             time: '2 min ago'  },
    { id: 2, type: 'review',  text: 'Priya R. left a 5★ review on Theory of Computation',  time: '18 min ago' },
    { id: 3, type: 'enroll',  text: 'Meera K. enrolled in CSS Architectures',               time: '1 hr ago'   },
    { id: 4, type: 'revenue', text: 'New sale — ₹5,890 from Full-Stack React course',       time: '3 hr ago'   },
    { id: 5, type: 'enroll',  text: 'Rohan B. enrolled in Soft Computing',                  time: '5 hr ago'   },
];

const InstructorDashboard = () => {
    const [courses, setCourses] = useState(MOCK_COURSES);
    const [toast,   setToast]   = useState(null);
    const navigate  = useNavigate();

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

    const handleDelete = (courseId) => {
        if (!window.confirm('Delete this course? (prototype — no real data deleted)')) return;
        setCourses(prev => prev.filter(c => c.id !== courseId));
        showToast('🗑️ Course removed from list.');
    };

    return (
        <div className="dashboard-content">
            {/* Toast */}
            {toast && (
                <div style={{ position:'fixed', top:'1.5rem', right:'1.5rem', zIndex:9999, padding:'0.9rem 1.5rem', background:'#10B981', color:'white', borderRadius:'0.5rem', fontWeight:700, boxShadow:'0 4px 12px rgba(0,0,0,0.15)', fontFamily:'Inter,sans-serif' }}>
                    {toast}
                </div>
            )}

            {/* ── Header ─────────────────────────────────── */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">Instructor Dashboard</h1>
                    <p className="page-subtitle">Welcome back! Here's your performance overview.</p>
                </div>
                <Link to="/instructor/course-builder" className="primary-btn">
                    + Create New Course
                </Link>
            </header>

            {/* ── Stat Cards ─────────────────────────────── */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon-wrapper blue"><DollarSign size={22}/></div>
                    <div className="stat-details">
                        <span className="stat-label">Total Revenue</span>
                        <h3 className="stat-value">${MOCK_STATS.totalRevenue.toLocaleString()}</h3>
                        <span className="stat-trend positive"><TrendingUp size={13}/> +12% this month</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon-wrapper green"><Users size={22}/></div>
                    <div className="stat-details">
                        <span className="stat-label">Total Enrollments</span>
                        <h3 className="stat-value">{MOCK_STATS.totalEnrollments.toLocaleString()}</h3>
                        <span className="stat-trend positive"><TrendingUp size={13}/> Across all courses</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon-wrapper purple"><BookOpen size={22}/></div>
                    <div className="stat-details">
                        <span className="stat-label">Published Courses</span>
                        <h3 className="stat-value">{MOCK_STATS.activeCourses}</h3>
                        <span className="stat-trend neutral">1 draft in progress</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon-wrapper orange"><Star size={22}/></div>
                    <div className="stat-details">
                        <span className="stat-label">Avg. Course Rating</span>
                        <h3 className="stat-value">⭐ {MOCK_STATS.avgRating}</h3>
                        <span className="stat-trend positive">Top 5% instructor</span>
                    </div>
                </div>
            </div>

            {/* ── Two-column lower section ────────────────── */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:'1.5rem', alignItems:'start' }}>

                {/* ── Course Table ──────────────────────── */}
                <section className="dashboard-section" style={{ marginBottom:0 }}>
                    <h3 className="section-title">Your Courses</h3>
                    <div className="saas-table-container">
                        <table className="saas-table">
                            <thead>
                                <tr>
                                    <th>Course Title</th>
                                    <th>Status</th>
                                    <th>Students</th>
                                    <th>Revenue</th>
                                    <th>Rating</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courses.map(course => (
                                    <tr key={course.id}>
                                        <td className="font-medium" style={{ maxWidth:220 }}>{course.title}</td>
                                        <td><span className={`status-badge ${course.status}`}>{course.status}</span></td>
                                        <td>{course.students.toLocaleString()}</td>
                                        <td style={{ fontWeight:700, color:'#0F172A' }}>${course.revenue.toLocaleString()}</td>
                                        <td>{course.rating ? `⭐ ${course.rating}` : '—'}</td>
                                        <td>
                                            <div style={{ display:'flex', gap:'0.25rem' }}>
                                                <button className="text-btn" onClick={() => navigate('/instructor/course-builder')}>
                                                    <Edit3 size={13}/> Edit
                                                </button>
                                                <button className="action-icon text-danger" onClick={() => handleDelete(course.id)}>
                                                    <Trash2 size={14}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* ── Recent Activity Feed ──────────────── */}
                <section className="dashboard-section" style={{ marginBottom:0 }}>
                    <h3 className="section-title">Recent Activity</h3>
                    <div className="saas-table-container" style={{ padding:'0.5rem 1rem' }}>
                        {RECENT_ACTIVITY.map(a => (
                            <div key={a.id} style={{ display:'flex', gap:'0.75rem', padding:'0.75rem 0', borderBottom:'1px solid #F1F5F9' }}>
                                <div style={{ width:32, height:32, borderRadius:'50%', background: a.type==='enroll'?'#EFF6FF':a.type==='review'?'#FEF9C3':'#ECFDF5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:'0.9rem' }}>
                                    {a.type==='enroll'?'👤':a.type==='review'?'⭐':'💰'}
                                </div>
                                <div>
                                    <p style={{ fontSize:'0.8rem', color:'#374151', margin:0, lineHeight:1.4 }}>{a.text}</p>
                                    <p style={{ fontSize:'0.72rem', color:'#9CA3AF', margin:'0.15rem 0 0' }}>{a.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default InstructorDashboard;
