import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../firebase';
import { BookOpen, GraduationCap } from 'lucide-react';

const styles = {
    container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #EFF6FF 0%, #F3F4F6 100%)', padding: '2rem' },
    card: { background: 'white', borderRadius: '1rem', padding: '2.5rem', width: '100%', maxWidth: '460px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '1px solid #E5E7EB' },
    logo: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '1.4rem', fontWeight: 800, color: '#2563EB' },
    h2: { fontSize: '1.6rem', fontWeight: 700, textAlign: 'center', color: '#111827', marginBottom: '0.4rem' },
    subtitle: { textAlign: 'center', color: '#6B7280', fontSize: '0.95rem', marginBottom: '2rem' },
    error: { background: '#FEF2F2', color: '#DC2626', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.9rem', marginBottom: '1.5rem', border: '1px solid #FCA5A5' },
    divider: { textAlign: 'center', color: '#9CA3AF', margin: '1.5rem 0', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.75rem' },
    dividerLine: { flex: 1, height: '1px', background: '#E5E7EB' },
    googleBtn: (disabled) => ({
        width: '100%', padding: '0.85rem', border: '1px solid #E5E7EB', borderRadius: '0.6rem',
        background: disabled ? '#F9FAFB' : 'white', display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: '0.75rem', fontSize: '1rem', fontWeight: 600,
        color: disabled ? '#9CA3AF' : '#374151', cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
    }),
    roleToggleGroup: { display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' },
    roleBtn: (active) => ({ flex: 1, padding: '0.85rem', borderRadius: '0.6rem', border: `2px solid ${active ? '#2563EB' : '#E5E7EB'}`, background: active ? '#EFF6FF' : 'white', color: active ? '#2563EB' : '#6B7280', fontWeight: 600, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }),
    saveBtn: (loading) => ({ width: '100%', padding: '0.85rem', borderRadius: '0.6rem', background: loading ? '#93C5FD' : '#2563EB', color: 'white', border: 'none', fontSize: '1rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }),
    footer: { textAlign: 'center', color: '#6B7280', fontSize: '0.85rem', marginTop: '1.5rem' },
};

const GoogleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 48 48">
        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.5 2.9-2.2 5.4-4.7 7l7.6 5.9c4.4-4.1 7-10.1 7-16.9z"/>
        <path fill="#34A853" d="M24 47c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.2-8.3 2.2-6.3 0-11.7-4.3-13.6-10.1l-7.8 6.1C6.3 42.5 14.6 47 24 47z"/>
        <path fill="#FBBC05" d="M10.4 28.4C9.9 26.9 9.6 25.2 9.6 24s.3-2.9.8-4.4l-7.8-6.1A22.9 22.9 0 0 0 1 24c0 3.7.9 7.2 2.6 10.3l7.8-5.9z"/>
        <path fill="#EA4335" d="M24 9.6c3.6 0 6.8 1.2 9.3 3.7l7-7C36 2.4 30.5.1 24 .1 14.6.1 6.3 4.5 2.6 11.6l7.8 6.1C12.3 13.8 17.7 9.6 24 9.6z"/>
    </svg>
);

const Spinner = () => (
    <div style={{ display: 'inline-block', width: '18px', height: '18px', border: '3px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
);

const FirebaseLogin = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [savingRole, setSavingRole] = useState(false);
    const [pendingUser, setPendingUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState('Student');

    // Handle redirect result on page load (fallback from signInWithRedirect)
    useEffect(() => {
        const checkRedirectResult = async () => {
            try {
                const result = await getRedirectResult(auth);
                if (result?.user) {
                    await handleUserAfterAuth(result.user);
                }
            } catch (err) {
                console.error('Redirect result error:', err);
            }
        };
        checkRedirectResult();
    }, []);

    const redirectByRole = (role) => {
        if (role === 'Instructor' || role === 'Admin') navigate('/instructor/dashboard', { replace: true });
        else navigate('/student/catalog', { replace: true });
    };

    const handleUserAfterAuth = async (user) => {
        const userDocRef = doc(db, 'users', user.uid);
        const userSnapshot = await getDoc(userDocRef);
        if (userSnapshot.exists()) {
            redirectByRole(userSnapshot.data().role);
        } else {
            // New user — show role picker
            setPendingUser({
                uid: user.uid,
                displayName: user.displayName,
                email: user.email,
                photoURL: user.photoURL,
            });
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setLoading(true);
        try {
            // Try popup first; many COOP-strict browsers will fall back to redirect
            const result = await signInWithPopup(auth, googleProvider);
            await handleUserAfterAuth(result.user);
        } catch (err) {
            console.error('Popup error:', err.code, err.message);
            if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user') {
                // Fallback: use redirect flow (no popup needed)
                setError('Popup was blocked — redirecting to Google Sign-In...');
                setTimeout(() => signInWithRedirect(auth, googleProvider), 1200);
            } else if (err.code === 'auth/cancelled-popup-request') {
                setLoading(false); // User opened multiple popups, silently reset
            } else {
                setError(err.message || 'Google Sign-In failed. Check your Firebase config keys.');
                setLoading(false);
            }
        }
    };

    const handleRoleSave = async () => {
        if (!pendingUser) return;
        setSavingRole(true);
        try {
            await setDoc(doc(db, 'users', pendingUser.uid), {
                uid: pendingUser.uid,
                displayName: pendingUser.displayName,
                email: pendingUser.email,
                photoURL: pendingUser.photoURL || '',
                role: selectedRole,
                createdAt: new Date().toISOString(),
            });
            redirectByRole(selectedRole);
        } catch (err) {
            console.error('Firestore save error:', err);
            setError('Failed to save your role. Please try again.');
            setSavingRole(false);
        }
    };

    // ── Role selection (new user) ────────────────────────────
    if (pendingUser) {
        return (
            <div style={styles.container}>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <div style={styles.card}>
                    <div style={styles.logo}><BookOpen size={28}/> EduHub</div>
                    <h2 style={styles.h2}>Welcome, {pendingUser.displayName?.split(' ')[0]}! 👋</h2>
                    <p style={styles.subtitle}>How will you be using EduHub?</p>
                    {error && <div style={styles.error}>{error}</div>}

                    <p style={{ fontWeight: 600, color: '#374151', marginBottom: '0.75rem', textAlign: 'center', fontSize: '0.95rem' }}>I want to join as a:</p>

                    <div style={styles.roleToggleGroup}>
                        <button style={styles.roleBtn(selectedRole === 'Student')} onClick={() => setSelectedRole('Student')}>
                            <GraduationCap size={26}/>
                            <strong>Student</strong>
                            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: selectedRole === 'Student' ? '#3B82F6' : '#9CA3AF' }}>Learn new skills</span>
                        </button>
                        <button style={styles.roleBtn(selectedRole === 'Instructor')} onClick={() => setSelectedRole('Instructor')}>
                            <BookOpen size={26}/>
                            <strong>Instructor</strong>
                            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: selectedRole === 'Instructor' ? '#3B82F6' : '#9CA3AF' }}>Teach & earn</span>
                        </button>
                    </div>

                    <button style={styles.saveBtn(savingRole)} onClick={handleRoleSave} disabled={savingRole}>
                        {savingRole ? <Spinner /> : `Continue as ${selectedRole} →`}
                    </button>

                    <p style={styles.footer}>You can update your role later in Account Settings.</p>
                </div>
            </div>
        );
    }

    // ── Login screen ─────────────────────────────────────────
    return (
        <div style={styles.container}>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <div style={styles.card}>
                <div style={styles.logo}><BookOpen size={28}/> EduHub</div>
                <h2 style={styles.h2}>Welcome back</h2>
                <p style={styles.subtitle}>Sign in to continue your learning journey</p>

                {error && <div style={styles.error}>{error}</div>}

                <button
                    id="google-signin-btn"
                    style={styles.googleBtn(loading)}
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                >
                    {loading ? <Spinner /> : <GoogleIcon />}
                    {loading ? 'Connecting to Google...' : 'Continue with Google'}
                </button>

                <div style={styles.divider}>
                    <span style={styles.dividerLine}/>
                    <span>No password required</span>
                    <span style={styles.dividerLine}/>
                </div>

                <p style={styles.footer}>
                    By continuing you agree to EduHub's Terms of Service and Privacy Policy.
                </p>
            </div>
        </div>
    );
};

export default FirebaseLogin;
