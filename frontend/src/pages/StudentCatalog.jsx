import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, ChevronRight, Search, BookOpen, Zap, TrendingUp } from 'lucide-react';
import { getCourseProgress } from '../utils/progress';
import './StudentCatalog.css';

// ── Helpers ──────────────────────────────────────────────────
const StarRating = ({ rating }) => {
    const full  = Math.floor(rating);
    const half  = rating % 1 >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return (
        <div className="stars" aria-label={`${rating} out of 5`}>
            {Array(full).fill(0).map((_,i) => <span key={`f${i}`} className="star">★</span>)}
            {half && <span className="star">½</span>}
            {Array(empty).fill(0).map((_,i) => <span key={`e${i}`} className="star empty">★</span>)}
        </div>
    );
};

// ── Mock Data ────────────────────────────────────────────────
// Base data — progress % is loaded dynamically from localStorage
const IN_PROGRESS_BASE = [
    { id: 'p1', title: 'Mastering Soft Computing & Neural Networks', instructor: 'Dr. Priya Sharma',   totalLessons: 11, gradient: 'linear-gradient(135deg,#667eea,#764ba2)', label: 'CSE 4th Yr' },
    { id: 'p2', title: 'Advanced Theory of Computation: Automata',   instructor: 'Prof. Anand Krishnan', totalLessons: 11, gradient: 'linear-gradient(135deg,#11998e,#38ef7d)', label: 'CS Core'   },
    { id: 'p3', title: 'Jackson Structured Design Fundamentals',      instructor: 'Dr. Meera Nair',      totalLessons: 11, gradient: 'linear-gradient(135deg,#f093fb,#f5576c)', label: 'SE Module' },
];

const RECOMMENDED = [
    { id: 'r1', title: 'Modern CSS Architectures: Grid, BEM & Design Systems', instructor: 'Arjun Verma', rating: 4.9, reviews: 12400, price: 89.99, duration: '14h 20m', students: 48200, category: 'Web Design', badge: 'bestseller', gradient: 'linear-gradient(135deg,#3B82F6,#1D4ED8)' },
    { id: 'r2', title: 'Mastering Soft Computing & Neural Networks',            instructor: 'Dr. Priya Sharma', rating: 4.8, reviews: 9800,  price: 69.99, duration: '18h 45m', students: 31500, category: 'AI / ML',   badge: 'hot',        gradient: 'linear-gradient(135deg,#667eea,#764ba2)' },
    { id: 'r3', title: 'Advanced Theory of Computation: Automata & Languages',  instructor: 'Prof. Anand Krishnan', rating: 4.7, reviews: 7200, price: 59.99, duration: '11h 10m', students: 22100, category: 'CS Theory', badge: 'new',   gradient: 'linear-gradient(135deg,#11998e,#38ef7d)' },
    { id: 'r4', title: 'Jackson Structured Design Fundamentals',                instructor: 'Dr. Meera Nair',  rating: 4.6, reviews: 5400,  price: 49.99, duration: '9h 00m',  students: 15800, category: 'Soft. Eng.', badge: 'popular',    gradient: 'linear-gradient(135deg,#f093fb,#f5576c)' },
    { id: 'r5', title: 'Full-Stack React & Node.js: Production Patterns',       instructor: 'Rohan Das',       rating: 4.9, reviews: 18200, price: 94.99, duration: '22h 30m', students: 72000, category: 'Full Stack',  badge: 'bestseller', gradient: 'linear-gradient(135deg,#F59E0B,#D97706)' },
    { id: 'r6', title: 'System Design for Senior Engineers',                    instructor: 'Vikram Singh',    rating: 4.8, reviews: 14100, price: 0,     duration: '6h 15m',  students: 43000, category: 'Architecture', badge: 'new',        gradient: 'linear-gradient(135deg,#10B981,#059669)' },
    { id: 'r7', title: 'PostgreSQL: Advanced Queries & Performance Tuning',     instructor: 'Sanjay Patel',    rating: 4.7, reviews: 6300,  price: 44.99, duration: '8h 40m',  students: 18000, category: 'Databases',   badge: 'hot',        gradient: 'linear-gradient(135deg,#8B5CF6,#6D28D9)' },
    { id: 'r8', title: 'The Complete TypeScript + React Developer',             instructor: 'Neha Joshi',      rating: 4.8, reviews: 11500, price: 79.99, duration: '16h 55m', students: 54000, category: 'Web Dev',      badge: 'bestseller', gradient: 'linear-gradient(135deg,#EC4899,#BE185D)' },
];

const TRENDING = [
    { id: 't1', title: 'Generative AI for Developers with Python',        instructor: 'Ibrahim Al-Rashid', rating: 4.9, reviews: 22000, price: 99.99, duration: '20h 00m', students: 95000, category: 'Gen AI',    badge: 'hot',        gradient: 'linear-gradient(135deg,#FF6B6B,#FFE66D)' },
    { id: 't2', title: 'Kubernetes & Docker: From Zero to Production',    instructor: 'Sofia Mendes',      rating: 4.8, reviews: 16700, price: 84.99, duration: '17h 30m', students: 68000, category: 'DevOps',   badge: 'bestseller', gradient: 'linear-gradient(135deg,#4facfe,#00f2fe)' },
    { id: 't3', title: 'Cloud Computing on AWS: Solutions Architect',     instructor: 'James O\'Brien',    rating: 4.7, reviews: 13400, price: 74.99, duration: '24h 15m', students: 52000, category: 'Cloud',    badge: 'popular',    gradient: 'linear-gradient(135deg,#43e97b,#38f9d7)' },
    { id: 't4', title: 'Ethical Hacking & Penetration Testing 2024',     instructor: 'Fatima Hassan',     rating: 4.9, reviews: 19800, price: 0,     duration: '15h 45m', students: 88000, category: 'Security', badge: 'hot',        gradient: 'linear-gradient(135deg,#fa709a,#fee140)' },
];

const FILTERS = ['All', 'Web Dev', 'AI / ML', 'Cloud', 'DevOps', 'CS Theory', 'Design', 'Databases'];

// ── Course Card ───────────────────────────────────────────────
const CourseCard = ({ course }) => (
    <Link to={`/student/course/${course.id}/learn`} className="course-card">
        {/* Thumbnail */}
        <div className="course-thumb" style={{ background: course.gradient }}>
            <BookOpen size={52} className="course-thumb-icon" color="rgba(255,255,255,0.6)" />
            {course.badge && (
                <span className={`course-badge badge-${course.badge}`}>
                    {course.badge === 'bestseller' ? '🏆 Bestseller' :
                     course.badge === 'new'        ? '✨ New'        :
                     course.badge === 'hot'        ? '🔥 Hot'        : '⭐ Popular'}
                </span>
            )}
            <div className="course-card-cta">View Course →</div>
        </div>

        {/* Body */}
        <div className="course-card-body">
            <div className="course-category">{course.category}</div>
            <h3 className="course-title">{course.title}</h3>
            <p className="course-instructor">{course.instructor}</p>
            <div className="course-rating">
                <span className="rating-value">{course.rating}</span>
                <StarRating rating={course.rating} />
                <span className="rating-count">({course.reviews?.toLocaleString()})</span>
            </div>
        </div>

        {/* Footer */}
        <div className="course-card-footer">
            <span className="course-duration">
                <Clock size={12} /> {course.duration}
            </span>
            {course.price > 0
                ? <span className="course-price">${course.price}</span>
                : <span className="course-price-free">Free</span>
            }
        </div>
    </Link>
);

// ── Continue Learning Card ────────────────────────────────────
const ContinueCard = ({ course }) => (
    <Link to={`/student/course/${course.id}/learn`} className="continue-card">
        <div className="continue-thumb" style={{ background: course.gradient }}>
            <span className="continue-badge">{course.label}</span>
        </div>
        <div className="continue-body">
            <p className="continue-title">{course.title}</p>
            <p className="continue-instructor">{course.instructor}</p>
            <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${course.progress}%` }} />
            </div>
            <p className="progress-label">{course.progress}% complete</p>
        </div>
    </Link>
);

// ── Main Component ───────────────────────────────────────────
const StudentCatalog = () => {
    const [activeFilter,  setActiveFilter]  = useState('All');
    const [search,        setSearch]        = useState('');
    // Live progress from localStorage — refreshed each time catalog mounts
    const [inProgress, setInProgress] = useState(IN_PROGRESS_BASE.map(c => ({ ...c, progress: 0 })));

    useEffect(() => {
        setInProgress(IN_PROGRESS_BASE.map(c => ({
            ...c,
            progress: getCourseProgress(c.id, c.totalLessons)
        })));
    }, []);  // runs on every mount (when user navigates back from LearningRoom)

    const filteredRec = RECOMMENDED.filter(c =>
        (activeFilter === 'All' || c.category === activeFilter) &&
        (!search || c.title.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="catalog-page">

            {/* ── Hero ─────────────────────────────────────────── */}
            <section className="catalog-hero">
                <div className="catalog-hero-inner">
                    <div className="catalog-hero-text">
                        <h1>Welcome back, <span>Learner</span> 👋</h1>
                        <p>You're on a 14-day streak! Keep the momentum going — your next lesson is waiting.</p>
                        <div className="catalog-hero-search">
                            <input
                                type="text"
                                placeholder="Search courses, topics, skills..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            <button onClick={() => {}}><Search size={16} /></button>
                        </div>
                    </div>
                    <div className="catalog-hero-stats">
                        <div className="hero-stat">
                            <div className="hero-stat-value">19.5h</div>
                            <div className="hero-stat-label">Learned this week</div>
                        </div>
                        <div className="hero-stat">
                            <div className="hero-stat-value">8</div>
                            <div className="hero-stat-label">Courses done</div>
                        </div>
                        <div className="hero-stat">
                            <div className="hero-stat-value">🔥 14</div>
                            <div className="hero-stat-label">Day streak</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Filter Pills ──────────────────────────────────── */}
            <div className="catalog-filters">
                <div className="catalog-filters-inner">
                    {FILTERS.map(f => (
                        <button
                            key={f}
                            className={`filter-pill ${activeFilter === f ? 'active' : ''}`}
                            onClick={() => setActiveFilter(f)}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Content ──────────────────────────────────────── */}
            <div className="catalog-content">

                {/* ── Continue Learning ─────────────────────────── */}
                {!search && (
                    <section className="catalog-section">
                        <div className="catalog-section-header">
                            <h2 className="catalog-section-title">
                                <Zap size={22} style={{ display:'inline', verticalAlign:'middle', marginRight:'0.4rem', color:'#F59E0B' }} />
                                Continue Learning
                            </h2>
                            <a href="#" className="catalog-section-link">View all <ChevronRight size={14} /></a>
                        </div>
                        <div className="continue-row">
                            {inProgress.map(c => <ContinueCard key={c.id} course={c} />)}
                        </div>
                    </section>
                )}

                {/* ── Recommended ───────────────────────────────── */}
                <section className="catalog-section">
                    <div className="catalog-section-header">
                        <h2 className="catalog-section-title">
                            <BookOpen size={20} style={{ display:'inline', verticalAlign:'middle', marginRight:'0.4rem', color:'#2563EB' }} />
                            {search ? `Search results for "${search}"` : 'Recommended for You'}
                        </h2>
                        {!search && <a href="#" className="catalog-section-link">Browse all <ChevronRight size={14} /></a>}
                    </div>
                    {filteredRec.length === 0 ? (
                        <p style={{ color:'#6B7280', padding:'2rem 0' }}>No courses found for <strong>"{search}"</strong></p>
                    ) : (
                        <div className="course-grid">
                            {filteredRec.map(c => <CourseCard key={c.id} course={c} />)}
                        </div>
                    )}
                </section>

                {/* ── Trending ──────────────────────────────────── */}
                {!search && (
                    <section className="catalog-section">
                        <div className="catalog-section-header">
                            <h2 className="catalog-section-title">
                                <TrendingUp size={20} style={{ display:'inline', verticalAlign:'middle', marginRight:'0.4rem', color:'#10B981' }} />
                                Trending Right Now
                            </h2>
                            <a href="#" className="catalog-section-link">See all <ChevronRight size={14} /></a>
                        </div>
                        <div className="course-grid">
                            {TRENDING.map(c => <CourseCard key={c.id} course={c} />)}
                        </div>
                    </section>
                )}

            </div>
        </div>
    );
};

export default StudentCatalog;
