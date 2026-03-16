import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

// Pages
import FirebaseLogin       from './pages/FirebaseLogin';
import StudentCatalog      from './pages/StudentCatalog';
import StudentLayout       from './pages/StudentLayout';
import StudentAnalytics    from './pages/StudentAnalytics';
import StudentProfile      from './pages/StudentProfile';
import LearningRoom        from './pages/LearningRoom';
import ComingSoon          from './pages/ComingSoon';
import InstructorLayout    from './pages/InstructorLayout';
import InstructorDashboard from './pages/InstructorDashboard';
import InstructorAnalytics from './pages/InstructorAnalytics';
import CourseBuilder       from './pages/CourseBuilder';

// Courses that have real curriculum content in LearningRoom
const ENROLLED_IDS = new Set(['p1','p2','p3','mock-react','mock-uiux','mock-node','mock-course-id']);

// Smart guard: enrolled → LearningRoom, all others → ComingSoon
const CourseRoute = () => {
    const { user, role } = React.useContext(AuthCtx);
    const { courseId }   = useParams();
    if (!user)                       return <Navigate to="/login" replace />;
    if (!['Student'].includes(role)) return <Navigate to="/student/catalog" replace />;
    return ENROLLED_IDS.has(courseId) ? <LearningRoom /> : <ComingSoon />;
};

// ── Loading spinner (shown while Firebase resolves session) ──
const Loader = () => (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#F3F4F6' }}>
        <div style={{ textAlign:'center' }}>
            <div style={{ width:'48px', height:'48px', border:'4px solid #E5E7EB', borderTopColor:'#2563EB', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 1rem' }}/>
            <p style={{ color:'#6B7280', fontWeight:500 }}>Loading EduHub...</p>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
);

// ── Auth Context ─────────────────────────────────────────────
const AuthCtx = React.createContext({ user: null, role: null, loading: true });

const AuthProvider = ({ children }) => {
    const [user,    setUser]    = useState(undefined); // undefined = still loading
    const [role,    setRole]    = useState(null);

    useEffect(() => {
        return onAuthStateChanged(auth, async (fbUser) => {
            if (fbUser) {
                try {
                    const snap = await getDoc(doc(db, 'users', fbUser.uid));
                    setRole(snap.exists() ? snap.data().role : null);
                } catch(e) {
                    console.error('Firestore role fetch failed:', e);
                    setRole(null);
                }
                setUser(fbUser);
            } else {
                setUser(null);
                setRole(null);
            }
        });
    }, []);

    if (user === undefined) return <Loader />;

    return (
        <AuthCtx.Provider value={{ user, role }}>
            {children}
        </AuthCtx.Provider>
    );
};

// ── Route Guards ─────────────────────────────────────────────
// Guard that wraps layouts used as parent routes (renders <Outlet />)
const RequireLayout = ({ allowedRoles, Layout }) => {
    const { user, role } = React.useContext(AuthCtx);
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={role === 'Instructor' || role === 'Admin' ? '/instructor/dashboard' : '/student/catalog'} replace />;
    }
    return <Layout />;  // Layout already contains <Outlet /> inside it
};

// Guard for standalone routes (no layout)
const RequirePage = ({ allowedRoles, children }) => {
    const { user, role } = React.useContext(AuthCtx);
    if (!user)  return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={role === 'Instructor' || role === 'Admin' ? '/instructor/dashboard' : '/student/catalog'} replace />;
    }
    return children;
};

// Smart root redirect
const RootRedirect = () => {
    const { user, role } = React.useContext(AuthCtx);
    if (!user) return <Navigate to="/login" replace />;
    return <Navigate to={role === 'Instructor' || role === 'Admin' ? '/instructor/dashboard' : '/student/catalog'} replace />;
};

// Redirect already-logged-in users away from /login
const LoginGuard = () => {
    const { user, role } = React.useContext(AuthCtx);
    if (user && role) return <Navigate to={role === 'Instructor' || role === 'Admin' ? '/instructor/dashboard' : '/student/catalog'} replace />;
    return <FirebaseLogin />;
};

// ── App ──────────────────────────────────────────────────────
const App = () => (
    <BrowserRouter>
        <AuthProvider>
            <Routes>
                {/* Public */}
                <Route path="/login" element={<LoginGuard />} />
                <Route path="/"      element={<RootRedirect />} />

                {/* ── Student (layout wraps catalog + analytics + profile) ── */}
                <Route element={<RequireLayout allowedRoles={['Student']} Layout={StudentLayout} />}>
                    <Route path="/student/catalog"   element={<StudentCatalog />} />
                    <Route path="/student/analytics" element={<StudentAnalytics />} />
                    <Route path="/student/profile"   element={<StudentProfile />} />
                </Route>

                {/* Course Player — enrolled: LearningRoom | others: ComingSoon */}
                <Route path="/student/course/:courseId/learn" element={<CourseRoute />} />

                {/* ── Instructor (layout wraps all instructor pages) ── */}
                <Route element={<RequireLayout allowedRoles={['Instructor','Admin']} Layout={InstructorLayout} />}>
                    <Route path="/instructor/dashboard"     element={<InstructorDashboard />} />
                    <Route path="/instructor/course-builder" element={<CourseBuilder />} />
                    <Route path="/instructor/analytics"     element={<InstructorAnalytics />} />
                </Route>

                {/* 404 */}
                <Route path="*" element={
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100vh', background:'#F3F4F6' }}>
                        <h1 style={{ fontSize:'4rem', fontWeight:800, color:'#111827' }}>404</h1>
                        <p style={{ color:'#6B7280', margin:'0.5rem 0 1.5rem' }}>This page doesn't exist.</p>
                        <a href="/login" style={{ padding:'0.75rem 1.5rem', background:'#2563EB', color:'white', textDecoration:'none', borderRadius:'0.5rem', fontWeight:600 }}>
                            Back to Login
                        </a>
                    </div>
                } />
            </Routes>
        </AuthProvider>
    </BrowserRouter>
);

export default App;
