import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setToken, getUserContext } from '../utils/auth';
import axios from 'axios';
import { FiMail, FiLock, FiUser, FiAlertCircle, FiBookOpen } from 'react-icons/fi';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'Student'
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRoleChange = (role) => {
        setFormData({ ...formData, role });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', formData);

            setToken(res.data.token);
            const user = getUserContext();
            
            if (user?.role === 'Instructor') {
                navigate('/instructor/dashboard');
            } else {
                navigate('/student/catalog');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create account.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card signup-card">
                <div className="auth-header">
                    <h2>Create an account</h2>
                    <p>Start your learning journey with EduHub today.</p>
                </div>

                {error && <div className="auth-error"><FiAlertCircle /> {error}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    
                    {/* Role Selection Toggle */}
                    <div className="role-toggle-group">
                        <button 
                            type="button" 
                            className={`role-toggle-btn ${formData.role === 'Student' ? 'active' : ''}`}
                            onClick={() => handleRoleChange('Student')}
                        >
                            <FiBookOpen /> Student
                        </button>
                        <button 
                            type="button" 
                            className={`role-toggle-btn ${formData.role === 'Instructor' ? 'active' : ''}`}
                            onClick={() => handleRoleChange('Instructor')}
                        >
                            <FiUser /> Instructor
                        </button>
                    </div>

                    <div className="name-row">
                        <div className="input-group">
                            <label htmlFor="firstName">First name</label>
                            <div className="input-wrapper">
                                <FiUser className="input-icon" />
                                <input
                                    id="firstName"
                                    name="firstName"
                                    type="text"
                                    placeholder="Jane"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="input-group">
                            <label htmlFor="lastName">Last name</label>
                            <div className="input-wrapper">
                                <FiUser className="input-icon" />
                                <input
                                    id="lastName"
                                    name="lastName"
                                    type="text"
                                    placeholder="Doe"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <div className="input-wrapper">
                            <FiMail className="input-icon" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <div className="input-wrapper">
                            <FiLock className="input-icon" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="primary-btn submit-btn" disabled={loading}>
                        {loading ? 'Creating...' : 'Sign up'}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login" className="auth-link">Log in</Link>
                </div>
            </div>
        </div>
    );
};

export default Signup;
