import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Lock, ArrowLeft } from 'lucide-react';

// IDs that actually have real curriculum content in LearningRoom
const ENROLLED_COURSE_IDS = ['p1', 'p2', 'p3', 'mock-react', 'mock-uiux', 'mock-node', 'mock-course-id'];

const ComingSoon = () => {
    const { courseId } = useParams();
    const isEnrolled   = ENROLLED_COURSE_IDS.includes(courseId);

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 100%)', padding: '2rem'
        }}>
            <div style={{
                background: 'white', borderRadius: '1.25rem', padding: '3rem 2.5rem',
                maxWidth: '480px', width: '100%', textAlign: 'center',
                boxShadow: '0 20px 60px rgba(0,0,0,0.08)', border: '1px solid #E5E7EB'
            }}>
                {/* Icon */}
                <div style={{
                    width: '72px', height: '72px', borderRadius: '50%',
                    background: isEnrolled ? '#FEF3C7' : '#EFF6FF',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 1.5rem'
                }}>
                    {isEnrolled
                        ? <span style={{ fontSize: '2rem' }}>🔨</span>
                        : <Lock size={32} color="#2563EB" />
                    }
                </div>

                {/* Title */}
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#111827', marginBottom: '0.75rem' }}>
                    {isEnrolled ? 'Content Coming Soon' : 'Not Enrolled Yet'}
                </h1>

                {/* Body */}
                <p style={{ color: '#6B7280', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '0.5rem' }}>
                    {isEnrolled
                        ? 'This course is part of the EduHub prototype. The full video curriculum is being finalised and will be available soon.'
                        : 'This course is in the catalog but purchase & enrollment functionality is still being built. Check back soon!'
                    }
                </p>

                <p style={{
                    display: 'inline-block', background: isEnrolled ? '#FEF9C3' : '#EFF6FF',
                    color: isEnrolled ? '#92400E' : '#1D4ED8',
                    padding: '0.4rem 1rem', borderRadius: '2rem',
                    fontSize: '0.8rem', fontWeight: 700, margin: '1rem 0 1.75rem'
                }}>
                    🚧 Page yet to be updated
                </p>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link to="/student/catalog" style={{
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.65rem 1.25rem', background: '#2563EB', color: 'white',
                        textDecoration: 'none', borderRadius: '0.5rem', fontWeight: 700, fontSize: '0.9rem'
                    }}>
                        <ArrowLeft size={15}/> Back to Catalog
                    </Link>
                    <Link to="/student/analytics" style={{
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.65rem 1.25rem', border: '1.5px solid #E5E7EB',
                        color: '#374151', textDecoration: 'none', borderRadius: '0.5rem',
                        fontWeight: 700, fontSize: '0.9rem', background: 'white'
                    }}>
                        📊 My Progress
                    </Link>
                </div>

                <p style={{ color: '#9CA3AF', fontSize: '0.78rem', marginTop: '2rem' }}>
                    EduHub Prototype · Course ID: <code style={{ background: '#F3F4F6', padding: '0.1rem 0.4rem', borderRadius: '0.25rem' }}>{courseId}</code>
                </p>
            </div>
        </div>
    );
};

export default ComingSoon;
