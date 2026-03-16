import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updateProfile, signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Edit3, Mail, Shield, BookOpen, Award, Settings, LogOut, Save, X } from 'lucide-react';
import { getCourseProgress, getGlobalStats } from '../utils/progress';
import './StudentProfile.css';

// ── Course metadata (must match what LearningRoom uses) ─────
const TRACKED = [
    { id: 'p1', name: 'Mastering Soft Computing & Neural Networks', total: 11, icon: '🧠', gradient: 'linear-gradient(135deg,#667eea,#764ba2)' },
    { id: 'p2', name: 'Advanced Theory of Computation: Automata',   total: 11, icon: '⚙️', gradient: 'linear-gradient(135deg,#11998e,#38ef7d)' },
    { id: 'p3', name: 'Jackson Structured Design Fundamentals',      total: 11, icon: '📐', gradient: 'linear-gradient(135deg,#f093fb,#f5576c)' },
];
const TOTAL_LESSONS = Object.fromEntries(TRACKED.map(c => [c.id, c.total]));

// ── Achievement badge definitions ───────────────────────────
const BADGES = [
    { icon: '🥇', name: 'First Lesson',    desc: 'Complete your first lesson',      earnedAt: 1  },
    { icon: '🔥', name: '7-Day Streak',    desc: 'Study 7 days in a row',           earnedAt: 7  },
    { icon: '📚', name: 'Bookworm',        desc: 'Complete 10 lessons',             earnedAt: 10 },
    { icon: '🚀', name: 'Fast Learner',    desc: 'Finish a module in one day',      earnedAt: null },
    { icon: '🎓', name: 'Graduate',        desc: 'Complete an entire course',       earnedAt: null },
    { icon: '⭐', name: 'Top Reviewer',    desc: 'Leave 5 course reviews',          earnedAt: null },
];

// ── Initials avatar fallback ─────────────────────────────────
const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
};

// ── Main Component ───────────────────────────────────────────
const StudentProfile = () => {
    const firebaseUser = auth.currentUser;
    const navigate     = useNavigate();

    // ── State ─────────────────────────────────────────────────
    const [activeTab,  setActiveTab]  = useState('overview');
    const [editing,    setEditing]    = useState(false);
    const [saving,     setSaving]     = useState(false);
    const [toast,      setToast]      = useState(null);
    const [displayName, setDisplayName] = useState(firebaseUser?.displayName || '');
    const [bio,        setBio]        = useState('Computer Science student passionate about AI and systems programming.');
    const [location,   setLocation]   = useState('India');
    const [website,    setWebsite]    = useState('');

    // Notification toggles
    const [notifs, setNotifs] = useState({
        courseUpdates:  true,
        weeklyDigest:   true,
        achievements:   true,
        marketing:      false,
    });

    // Progress stats from localStorage
    const [stats,    setStats]    = useState({ totalCompletedLessons: 0, coursesCompleted: 0 });
    const [progRows, setProgRows] = useState([]);

    useEffect(() => {
        const g = getGlobalStats(TRACKED.map(c => c.id), TOTAL_LESSONS);
        setStats(g);
        setProgRows(TRACKED.map(c => ({ ...c, pct: getCourseProgress(c.id, c.total) })));
    }, []);

    const totalLessons = TRACKED.reduce((a, c) => a + c.total, 0);
    const overallPct   = totalLessons ? Math.round((stats.totalCompletedLessons / totalLessons) * 100) : 0;

    // Earned badges based on real progress
    const earnedBadges = BADGES.map(b => ({
        ...b,
        earned: b.earnedAt !== null && stats.totalCompletedLessons >= b.earnedAt
    }));

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2800); };

    // ── Save profile ──────────────────────────────────────────
    const handleSave = async () => {
        setSaving(true);
        try {
            // Update Firebase Auth display name
            await updateProfile(auth.currentUser, { displayName });

            // Update Firestore users doc
            await updateDoc(doc(db, 'users', firebaseUser.uid), { displayName, bio, location, website });

            setEditing(false);
            showToast('✅ Profile saved!');
        } catch (err) {
            console.error('Profile update failed:', err);
            showToast('❌ Save failed — check console.');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/login', { replace: true });
    };

    // ── Avatar ───────────────────────────────────────────────
    const AvatarImg = () => firebaseUser?.photoURL
        ? <img src={firebaseUser.photoURL} alt="avatar" className="profile-avatar" style={{ width:96, height:96, borderRadius:'50%', border:'4px solid white', objectFit:'cover', boxShadow:'0 4px 16px rgba(0,0,0,0.12)' }} />
        : <div className="profile-avatar">{getInitials(firebaseUser?.displayName)}</div>;

    return (
        <div className="profile-page">

            {/* ── Cover ──────────────────────────────────── */}
            <div className="profile-cover">
                <div className="profile-cover-pattern" />
            </div>

            <div className="profile-content">

                {/* ── Avatar + Actions ───────────────────── */}
                <div className="profile-avatar-row">
                    <div className="profile-avatar-wrap">
                        <AvatarImg />
                        <div className="profile-avatar-edit" title="Change photo (coming soon)">✎</div>
                    </div>
                    <div className="profile-header-actions">
                        {editing ? (
                            <>
                                <button className="profile-action-btn primary" onClick={handleSave} disabled={saving}>
                                    <Save size={14}/> {saving ? 'Saving…' : 'Save Changes'}
                                </button>
                                <button className="profile-action-btn secondary" onClick={() => setEditing(false)}>
                                    <X size={14}/> Cancel
                                </button>
                            </>
                        ) : (
                            <>
                                <button className="profile-action-btn secondary" onClick={() => setEditing(true)}>
                                    <Edit3 size={14}/> Edit Profile
                                </button>
                                <button className="profile-action-btn danger" onClick={handleLogout}>
                                    <LogOut size={14}/> Sign Out
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* ── Name ───────────────────────────────── */}
                <div className="profile-name-row">
                    <h1 className="profile-name">{firebaseUser?.displayName || 'Student'}</h1>
                    <div className="profile-email">
                        <Mail size={14}/>
                        {firebaseUser?.email}
                        <span className="profile-verified"><Shield size={10}/> Verified</span>
                    </div>
                    {bio && !editing && <p style={{ color:'#6B7280', fontSize:'0.9rem', marginTop:'0.5rem' }}>{bio}</p>}
                </div>

                {/* ── Stats Bar ──────────────────────────── */}
                <div className="profile-stats-bar">
                    <div className="profile-stat-box">
                        <div className="profile-stat-icon">📚</div>
                        <div className="profile-stat-value">{stats.totalCompletedLessons}</div>
                        <div className="profile-stat-label">Lessons Completed</div>
                    </div>
                    <div className="profile-stat-box">
                        <div className="profile-stat-icon">🎓</div>
                        <div className="profile-stat-value">{stats.coursesCompleted}</div>
                        <div className="profile-stat-label">Courses Finished</div>
                    </div>
                    <div className="profile-stat-box">
                        <div className="profile-stat-icon">📈</div>
                        <div className="profile-stat-value">{overallPct}%</div>
                        <div className="profile-stat-label">Overall Progress</div>
                    </div>
                    <div className="profile-stat-box">
                        <div className="profile-stat-icon">🏅</div>
                        <div className="profile-stat-value">{earnedBadges.filter(b => b.earned).length}</div>
                        <div className="profile-stat-label">Badges Earned</div>
                    </div>
                </div>

                {/* ── Tabs ───────────────────────────────── */}
                <div className="profile-tabs">
                    {[
                        { key: 'overview',  label: '👤 Overview'     },
                        { key: 'progress',  label: '📈 My Courses'   },
                        { key: 'badges',    label: '🏅 Achievements'  },
                        { key: 'settings',  label: '⚙️ Settings'     },
                    ].map(t => (
                        <button key={t.key} className={`profile-tab-btn ${activeTab === t.key ? 'active' : ''}`}
                            onClick={() => setActiveTab(t.key)}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* ══════════════════════════════════════════
                    TAB: OVERVIEW
                ══════════════════════════════════════════ */}
                {activeTab === 'overview' && (
                    <>
                        <div className="profile-card">
                            <div className="profile-card-title"><Edit3 size={16}/> Personal Information</div>
                            <div className="profile-form-grid">
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Display Name</label>
                                    <input className="profile-form-input" value={displayName}
                                        onChange={e => setDisplayName(e.target.value)} disabled={!editing}
                                        placeholder="Your full name" />
                                </div>
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Email Address</label>
                                    <input className="profile-form-input" value={firebaseUser?.email || ''} disabled
                                        placeholder="Email" />
                                    <span className="profile-form-hint">Managed by Google — cannot be changed here.</span>
                                </div>
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Location</label>
                                    <input className="profile-form-input" value={location}
                                        onChange={e => setLocation(e.target.value)} disabled={!editing}
                                        placeholder="e.g. Bangalore, India" />
                                </div>
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Website / Portfolio</label>
                                    <input className="profile-form-input" value={website}
                                        onChange={e => setWebsite(e.target.value)} disabled={!editing}
                                        placeholder="https://yourwebsite.com" />
                                </div>
                                <div className="profile-form-group full">
                                    <label className="profile-form-label">Short Bio</label>
                                    <textarea className="profile-form-input" rows={3} value={bio}
                                        onChange={e => setBio(e.target.value)} disabled={!editing}
                                        placeholder="Tell others a bit about yourself..."
                                        style={{ resize:'vertical' }} />
                                </div>
                            </div>
                        </div>

                        <div className="profile-card">
                            <div className="profile-card-title"><Shield size={16}/> Account Details</div>
                            <div className="profile-form-grid">
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Account Type</label>
                                    <input className="profile-form-input" value="Google OAuth" disabled />
                                </div>
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Role</label>
                                    <input className="profile-form-input" value="Student" disabled />
                                </div>
                                <div className="profile-form-group">
                                    <label className="profile-form-label">User ID</label>
                                    <input className="profile-form-input" value={firebaseUser?.uid?.slice(0,18) + '…' || ''} disabled />
                                </div>
                                <div className="profile-form-group">
                                    <label className="profile-form-label">Member Since</label>
                                    <input className="profile-form-input"
                                        value={firebaseUser?.metadata?.creationTime
                                            ? new Date(firebaseUser.metadata.creationTime).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })
                                            : 'Unknown'} disabled />
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* ══════════════════════════════════════════
                    TAB: MY COURSES (live progress)
                ══════════════════════════════════════════ */}
                {activeTab === 'progress' && (
                    <div className="profile-card">
                        <div className="profile-card-title"><BookOpen size={16}/> Enrolled Courses</div>
                        {progRows.map(c => (
                            <div key={c.id} className="course-progress-row">
                                <div className="course-progress-thumb" style={{ background: c.gradient }}>
                                    {c.icon}
                                </div>
                                <div className="course-progress-info">
                                    <div className="course-progress-name">{c.name}</div>
                                    <div className="course-progress-bar-wrap">
                                        <div className="course-progress-bar-fill" style={{ width:`${c.pct}%`,
                                            background: c.pct === 100 ? 'linear-gradient(90deg,#10B981,#059669)' : undefined }} />
                                    </div>
                                </div>
                                <div className="course-progress-pct">
                                    {c.pct === 100 ? '✅' : `${c.pct}%`}
                                </div>
                            </div>
                        ))}
                        <div style={{ marginTop:'1.25rem', paddingTop:'1rem', borderTop:'1px solid #F3F4F6', display:'flex', gap:'0.75rem' }}>
                            <Link to="/student/catalog" className="profile-action-btn primary" style={{ textDecoration:'none' }}>
                                <BookOpen size={14}/> Browse More Courses
                            </Link>
                            <Link to="/student/analytics" className="profile-action-btn secondary" style={{ textDecoration:'none' }}>
                                📊 Full Analytics
                            </Link>
                        </div>
                    </div>
                )}

                {/* ══════════════════════════════════════════
                    TAB: BADGES / ACHIEVEMENTS
                ══════════════════════════════════════════ */}
                {activeTab === 'badges' && (
                    <div className="profile-card">
                        <div className="profile-card-title">
                            <Award size={16}/> Achievements
                            <span style={{ fontSize:'0.78rem', fontWeight:500, color:'#6B7280', marginLeft:'auto' }}>
                                {earnedBadges.filter(b => b.earned).length} / {BADGES.length} unlocked
                            </span>
                        </div>
                        <div className="badges-grid">
                            {earnedBadges.map((b, i) => (
                                <div key={i} className={`badge-item ${b.earned ? 'earned' : 'locked'}`}>
                                    <span className="badge-icon">{b.icon}</span>
                                    <div className="badge-name">{b.name}</div>
                                    <div className="badge-desc">{b.desc}</div>
                                    {!b.earned && <span className="badge-locked-overlay">🔒</span>}
                                </div>
                            ))}
                        </div>
                        <p style={{ color:'#9CA3AF', fontSize:'0.8rem', marginTop:'1.25rem', textAlign:'center' }}>
                            Complete lessons in the Learning Room to unlock more achievements.
                        </p>
                    </div>
                )}

                {/* ══════════════════════════════════════════
                    TAB: SETTINGS
                ══════════════════════════════════════════ */}
                {activeTab === 'settings' && (
                    <>
                        <div className="profile-card">
                            <div className="profile-card-title"><Settings size={16}/> Notification Preferences</div>
                            {[
                                { key:'courseUpdates',  label:'Course Updates',      sub:'New lessons added to enrolled courses' },
                                { key:'weeklyDigest',   label:'Weekly Digest Email',  sub:'Summary of your progress every Monday' },
                                { key:'achievements',   label:'Achievement Alerts',   sub:'When you unlock a new badge' },
                                { key:'marketing',      label:'Product News',         sub:'New features, promotions from EduHub' },
                            ].map(n => (
                                <div key={n.key} className="toggle-row">
                                    <div>
                                        <div className="toggle-label">{n.label}</div>
                                        <div className="toggle-sub">{n.sub}</div>
                                    </div>
                                    <label className="toggle-switch">
                                        <input type="checkbox" checked={notifs[n.key]}
                                            onChange={() => setNotifs(prev => ({ ...prev, [n.key]: !prev[n.key] }))} />
                                        <span className="toggle-slider"/>
                                    </label>
                                </div>
                            ))}
                        </div>

                        <div className="profile-card">
                            <div className="profile-card-title" style={{ color:'#DC2626' }}>⚠️ Danger Zone</div>
                            <p style={{ fontSize:'0.875rem', color:'#6B7280', marginBottom:'1rem' }}>
                                These actions are permanent. This is a prototype — no data is truly deleted yet.
                            </p>
                            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
                                <button className="profile-action-btn danger" onClick={() => showToast('🚧 Export coming soon!')}>
                                    📦 Export My Data
                                </button>
                                <button className="profile-action-btn danger" onClick={() => { if(window.confirm('Clear all lesson progress?')) { localStorage.removeItem('eduhub_progress'); showToast('🗑️ Progress cleared.'); window.location.reload(); } }}>
                                    🗑️ Reset Progress
                                </button>
                                <button className="profile-action-btn danger" onClick={() => showToast('🚧 Account deletion coming soon — contact support.')}>
                                    ❌ Delete Account
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* ── Toast ──────────────────────────────────── */}
            <div className={`profile-toast ${toast ? 'show' : ''}`}>{toast}</div>
        </div>
    );
};

export default StudentProfile;
