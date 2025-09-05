import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaSignOutAlt, FaIdBadge, FaUserTag, FaExclamationCircle } from 'react-icons/fa';
import './UserAccount.css';

const UserAccount = () => {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    useEffect(() => {
        const fetchUserProfile = async () => {
            const token = localStorage.getItem('token');
            const userRole = localStorage.getItem('userRole');

            if (!token || userRole !== 'customer') {
                navigate('/login');
                return;
            }

            try {
                const response = await axios.get('http://localhost:5000/api/auth/profile', {
                    headers: {
                        'x-auth-token': token,
                    },
                });
                setUserData(response.data);
            } catch (err) {
                console.error('Error fetching user profile:', err);
                setError(err.response?.data?.message || 'Failed to load user profile.');
                if (err.response?.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('userRole');
                    localStorage.removeItem('userId');
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchUserProfile();
    }, [navigate]);

    const handleLogoutConfirm = () => {
        setShowLogoutConfirm(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userId');
        setShowLogoutConfirm(false);
        navigate('/');
    };

    const handleCancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    if (loading) {
        return (
            <div className="user-account-container">
                <div className="user-account-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading your profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="user-account-container">
                <div className="user-account-error">
                    <FaExclamationCircle className="error-icon" />
                    <p>Error: {error}</p>
                    <button onClick={() => window.location.reload()} className="retry-button">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!userData) {
        return (
            <div className="user-account-container">
                <div className="user-account-empty">
                    <p>No user data found.</p>
                    <button onClick={() => navigate('/login')} className="login-redirect-button">
                        Return to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="user-account-container">
            <div className="user-account-box">
                <div className="user-account-avatar"></div>
                <h1 className="user-account-title">
                    Welcome, <span>{userData.username}</span>!
                </h1>
                <p className="user-account-subtitle">Here's your account information</p>
                
                <div className="user-account-info">
                    <div className="user-detail-item">
                        <FaIdBadge className="detail-icon" />
                        <div className="detail-content">
                            <span className="detail-label">User ID</span>
                            <span className="detail-value">{userData.id}</span>
                        </div>
                    </div>
                    
                    <div className="user-detail-item">
                        <FaUser className="detail-icon" />
                        <div className="detail-content">
                            <span className="detail-label">Username</span>
                            <span className="detail-value">{userData.username}</span>
                        </div>
                    </div>
                    
                    <div className="user-detail-item">
                        <FaEnvelope className="detail-icon" />
                        <div className="detail-content">
                            <span className="detail-label">Email</span>
                            <span className="detail-value">{userData.email}</span>
                        </div>
                    </div>
                    
                    <div className="user-detail-item highlight">
                        <FaUserTag className="detail-icon" />
                        <div className="detail-content">
                            <span className="detail-label">Role</span>
                            <span className="detail-value">{userData.role}</span>
                        </div>
                    </div>
                </div>
                
                <button onClick={handleLogoutConfirm} className="user-account-logout-btn">
                    <FaSignOutAlt className="button-icon" />
                    Logout
                </button>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="logout-modal-overlay">
                    <div className="logout-modal">
                        <h3 className="modal-title">Confirm Logout</h3>
                        <p className="modal-text">Are you sure you want to log out?</p>
                        <div className="modal-buttons">
                            <button onClick={handleLogout} className="modal-btn confirm-btn">
                                Yes, Logout
                            </button>
                            <button onClick={handleCancelLogout} className="modal-btn cancel-btn">
                                No, Stay Logged In
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserAccount;