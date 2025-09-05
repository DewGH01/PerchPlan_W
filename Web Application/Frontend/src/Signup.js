import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaUserTag, FaEye, FaEyeSlash, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import './Signup.css';

const Signup = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('customer');
    const [statusMessage, setStatusMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const navigate = useNavigate();

    const validateForm = () => {
        const errors = {};
        
        // Username validation
        if (!username.trim()) {
            errors.username = 'Username is required';
        } else if (username.length < 3) {
            errors.username = 'Username must be at least 3 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            errors.username = 'Username can only contain letters, numbers, and underscores';
        }
        
        // Email validation
        if (!email.trim()) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            errors.email = 'Please enter a valid email address';
        }
        
        // Password validation
        if (!password) {
            errors.password = 'Password is required';
        } else if (password.length < 6) {
            errors.password = 'Password must be at least 6 characters long';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
            errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        }
        
        // Confirm password validation
        if (password !== confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }
        
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setStatusMessage('');
        setIsError(false);
        
        if (!validateForm()) {
            setIsError(true);
            setStatusMessage('Please fix the validation errors');
            return;
        }
        
        setSubmitting(true);

        try {
            const response = await axios.post('http://localhost:5000/api/auth/signup', {
                username,
                email,
                password,
                role,
            });

            console.log('Signup successful:', response.data);
            setStatusMessage('Signup successful! Redirecting to login...');
            setIsError(false);

            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (error) {
            const errorMessage = error.response?.data?.message || 'An unexpected error occurred during signup.';
            setStatusMessage(errorMessage);
            setIsError(true);
            console.error('Signup error:', error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="signup-container">
            <div className="signup-box">
                <div className="signup-avatar"></div>
                <h1 className="signup-title">Create Account</h1>
                <p className="signup-subtitle">Join us today and get started</p>
                
                <form onSubmit={handleSignup} className="signup-form">
                    <div className="signup-form-group">
                        <label htmlFor="username" className="signup-input-label">
                            <FaUser className="input-icon" />
                            Username
                        </label>
                        <input
                            type="text"
                            id="username"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={`signup-input ${validationErrors.username ? 'error' : ''}`}
                            required
                        />
                        {validationErrors.username && (
                            <span className="validation-error">{validationErrors.username}</span>
                        )}
                    </div>
                    
                    <div className="signup-form-group">
                        <label htmlFor="email" className="signup-input-label">
                            <FaEnvelope className="input-icon" />
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={`signup-input ${validationErrors.email ? 'error' : ''}`}
                            required
                        />
                        {validationErrors.email && (
                            <span className="validation-error">{validationErrors.email}</span>
                        )}
                    </div>
                    
                    <div className="signup-form-group">
                        <label htmlFor="password" className="signup-input-label">
                            <FaLock className="input-icon" />
                            Password
                        </label>
                        <div className="password-input-container">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`signup-input ${validationErrors.password ? 'error' : ''}`}
                                required
                            />
                            <span 
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                        {validationErrors.password && (
                            <span className="validation-error">{validationErrors.password}</span>
                        )}
                    </div>
                    
                    <div className="signup-form-group">
                        <label htmlFor="confirmPassword" className="signup-input-label">
                            <FaLock className="input-icon" />
                            Confirm Password
                        </label>
                        <div className="password-input-container">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                id="confirmPassword"
                                placeholder="Confirm your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={`signup-input ${validationErrors.confirmPassword ? 'error' : ''}`}
                                required
                            />
                            <span 
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                        {validationErrors.confirmPassword && (
                            <span className="validation-error">{validationErrors.confirmPassword}</span>
                        )}
                    </div>
                    
                    <div className="signup-form-group">
                        <label htmlFor="role" className="signup-input-label">
                            <FaUserTag className="input-icon" />
                            Role
                        </label>
                        <select
                            id="role"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="signup-select"
                        >
                            <option value="customer">Customer</option>
                            {/* Add other roles if needed */}
                        </select>
                    </div>
                    
                    <button 
                        type="submit" 
                        className="signup-button" 
                        disabled={submitting}
                    >
                        <FaUserPlus className="button-icon" />
                        {submitting ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                {statusMessage && (
                    <div className={`signup-status-message ${isError ? 'error' : 'success'}`}>
                        {statusMessage}
                    </div>
                )}
                
                <div className="signup-login-link">
                    Already have an account? <a href="/login"><FaSignInAlt className="link-icon" /> Login</a>
                </div>
            </div>
        </div>
    );
};

export default Signup;