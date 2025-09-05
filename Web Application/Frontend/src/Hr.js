import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaSignOutAlt, FaCalendarCheck, FaHome, 
  FaMap, FaHardHat, FaUserTie, FaDoorOpen 
} from 'react-icons/fa';
import './Hr.css';

const Hr = () => {
    const navigate = useNavigate();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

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

    // HR dashboard cards data
    const hrCards = [
        {
            title: "Appointment Confirmations",
            path: "/hr-appointments",
            icon: <FaCalendarCheck />,
            description: "Review and confirm customer appointments"
        },
        {
            title: "Manage House Models",
            path: "/hr-house-models",
            icon: <FaHome />,
            description: "Update and maintain house model information"
        },
        {
            title: "Manage Land Listings",
            path: "/hr-land-listings",
            icon: <FaMap />,
            description: "Oversee land availability and listings"
        },
        {
            title: "Manage Contractors",
            path: "/hr-contractors",
            icon: <FaHardHat />,
            description: "Manage contractor profiles and services"
        }
    ];

    return (
        <div className="hr-container">
            <div className="hr-content-box">
                <div className="hr-header">
                    <div className="hr-avatar"></div>
                    <h1 className="hr-title">
                        <FaUserTie className="title-icon" />
                        Welcome, HR Professional!
                    </h1>
                    <p className="hr-subtitle">Human Resources Control Panel</p>
                </div>

                <section className="hr-section">
                    <h2 className="hr-section-title">Dashboard Overview</h2>
                    <p className="hr-description">
                        This is your central control panel as an HR professional. From here, you can efficiently manage various aspects of the application, including reviewing and confirming appointments, updating information for house models and land listings, and managing contractor details. Your dashboard provides the necessary tools for effective data management.
                    </p>
                </section>

                <section className="hr-section">
                    <h2 className="hr-section-title">Quick Access & Management</h2>
                    <div className="hr-buttons-grid">
                        {hrCards.map((card, index) => (
                            <Link 
                                to={card.path} 
                                key={index} 
                                className="hr-card"
                            >
                                <div className="card-icon">{card.icon}</div>
                                <h3 className="card-title">{card.title}</h3>
                                <p className="card-description">{card.description}</p>
                            </Link>
                        ))}
                    </div>
                </section>

                <div className="hr-footer">
                    <button
                        onClick={handleLogoutConfirm}
                        className="hr-logout-btn"
                    >
                        <FaSignOutAlt className="button-icon" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="logout-modal-overlay">
                    <div className="logout-modal">
                        <div className="modal-icon">
                            <FaDoorOpen />
                        </div>
                        <h3 className="modal-title">Confirm Logout</h3>
                        <p className="modal-text">Are you sure you want to log out?</p>
                        <div className="modal-buttons">
                            <button
                                onClick={handleLogout}
                                className="modal-btn confirm-btn"
                            >
                                Yes, Logout
                            </button>
                            <button
                                onClick={handleCancelLogout}
                                className="modal-btn cancel-btn"
                            >
                                No, Stay Logged In
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Hr;