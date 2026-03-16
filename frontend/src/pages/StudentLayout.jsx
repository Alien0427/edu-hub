import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { BookOpen, LogOut } from 'lucide-react';
import './Analytics.css';

const StudentLayout = () => {
    const location = useLocation();
    const navigate  = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login', { replace: true });
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    return (
        <div className="student-layout">
            <nav className="student-navbar">
                <Link to="/student/catalog" className="student-nav-brand">
                    <BookOpen size={24} />
                    <span>EduHub</span>
                </Link>

                <div className="student-nav-links">
                    <Link
                        to="/student/catalog"
                        className={`student-nav-item ${location.pathname === '/student/catalog' ? 'active' : ''}`}
                    >
                        Course Catalog
                    </Link>
                    <Link
                        to="/student/analytics"
                        className={`student-nav-item ${location.pathname === '/student/analytics' ? 'active' : ''}`}
                    >
                        My Progress
                    </Link>
                </div>

                <div className="student-nav-actions">
                    {/* Avatar / profile link */}
                    <Link to="/student/profile" title="My Profile" style={{ display:'flex', alignItems:'center', textDecoration:'none' }}>
                        {auth.currentUser?.photoURL
                            ? <img src={auth.currentUser.photoURL} alt="avatar"
                                style={{ width:34, height:34, borderRadius:'50%', border:'2px solid #E5E7EB', objectFit:'cover', cursor:'pointer' }} />
                            : <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#2563EB,#7C3AED)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:800, fontSize:'0.8rem', border:'2px solid #E5E7EB', cursor:'pointer' }}>
                                {(auth.currentUser?.displayName || 'S')[0].toUpperCase()}
                              </div>
                        }
                    </Link>
                    <button onClick={handleLogout} className="btn-logout">
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </nav>

            <main className="student-main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default StudentLayout;
