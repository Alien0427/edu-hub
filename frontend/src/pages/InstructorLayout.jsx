import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, PlusCircle, BarChart2, Settings, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import './Instructor.css';

const InstructorLayout = () => {
    const location  = useLocation();
    const navigate  = useNavigate();
    const user      = auth.currentUser;

    const handleLogout = async () => {
        try { await signOut(auth); } catch (e) { console.error(e); }
        navigate('/login', { replace: true });
    };

    const initials = (user?.displayName || 'I').split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase();

    const NAV = [
        { to: '/instructor/dashboard',     icon: <LayoutDashboard size={18}/>, label: 'Dashboard'     },
        { to: '/instructor/course-builder',icon: <PlusCircle size={18}/>,      label: 'Create Course'  },
        { to: '/instructor/analytics',     icon: <BarChart2 size={18}/>,       label: 'Analytics'      },
    ];

    return (
        <div className="saas-layout">
            {/* ── Sidebar ────────────────────────────────── */}
            <aside className="saas-sidebar">
                <div className="sidebar-brand">
                    <BookOpen size={22} className="brand-icon" />
                    <span>EduHub Pro</span>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-group">
                        <span className="nav-label">Workspace</span>
                        {NAV.map(n => (
                            <Link
                                key={n.to}
                                to={n.to}
                                className={`nav-item ${location.pathname === n.to ? 'active' : ''}`}
                            >
                                {n.icon} {n.label}
                            </Link>
                        ))}
                    </div>
                    <div className="nav-group" style={{ marginTop: 'auto' }}>
                        <span className="nav-label">Account</span>
                        <Link to="#" className="nav-item">
                            <Settings size={18}/> Settings
                        </Link>
                        <button className="nav-item logout-btn" onClick={handleLogout}>
                            <LogOut size={18}/> Log Out
                        </button>
                    </div>
                </nav>

                {/* ── Bottom user pill ────────────────────── */}
                <div className="sidebar-instructor">
                    {user?.photoURL
                        ? <img src={user.photoURL} alt="avatar" style={{ width:34, height:34, borderRadius:'50%', objectFit:'cover' }} />
                        : <div className="sidebar-instructor-avatar">{initials}</div>
                    }
                    <div>
                        <div className="sidebar-instructor-name">{user?.displayName || 'Instructor'}</div>
                        <div className="sidebar-instructor-role">Instructor</div>
                    </div>
                </div>
            </aside>

            {/* ── Page content ───────────────────────────── */}
            <main className="saas-main">
                <Outlet />
            </main>
        </div>
    );
};

export default InstructorLayout;
