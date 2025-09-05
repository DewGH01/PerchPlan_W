import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                email,
                password,
            });

            const { token, role, id } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('userRole', role);
            localStorage.setItem('userId', id);

            setMessage('Login successful! Redirecting...');
            setIsError(false);

            setTimeout(() => {
                if (role === 'admin') {
                    navigate('/admin');
                } else if (role === 'hr') {
                    navigate('/hr');
                } else if (role === 'customer') {
                    navigate('/useraccount');
                } else {
                    navigate('/');
                }
            }, 1500);

        } catch (error) {
            const errorMessage = error.response?.data?.message || 'An unexpected error occurred during login.';
            setMessage(errorMessage);
            setIsError(true);
            console.error('Login error:', error);
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-avatar"></div>
                <h1 className="login-title">Welcome Back</h1>
                <p className="login-subtitle">Sign in to access your account</p>
                
                <form onSubmit={handleLogin} className="login-form">
                    <div className="login-form-group">
                        <label htmlFor="email" className="login-input-label">
                            <FaUser className="input-icon" />
                            Email Address
                        </label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="login-input"
                            required
                        />
                    </div>
                    
                    <div className="login-form-group">
                        <label htmlFor="password" className="login-input-label">
                            <FaLock className="input-icon" />
                            Password
                        </label>
                        <div className="password-input-container">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="login-input"
                                required
                            />
                            <span 
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                    </div>
                    
                    <div className="login-options">
                        <div className="remember-me">
                            <input type="checkbox" id="remember" />
                            <label htmlFor="remember">Remember me</label>
                        </div>
                        <a href="/forgot-password" className="forgot-password">Forgot Password?</a>
                    </div>
                    
                    <button type="submit" className="login-button">
                        <FaSignInAlt className="button-icon" />
                        Sign In
                    </button>
                </form>

                {message && (
                    <div className={`login-message ${isError ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}
                
                <div className="login-divider">
                    <span>Or continue with</span>
                </div>
                
                <div className="social-login">
                    <button className="social-btn google-btn">Google</button>
                    <button className="social-btn facebook-btn">Facebook</button>
                </div>
                
                <div className="login-signup-link">
                    Don't have an account? <a href="/signup"><FaUserPlus className="link-icon" /> Sign Up</a>
                </div>
            </div>
        </div>
    );
};

export default Login;