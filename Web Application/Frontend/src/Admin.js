import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaSignOutAlt, FaUsers, FaHardHat, FaHome, 
  FaMap, FaEnvelope, FaBox, FaPlusCircle, 
  FaCalendarAlt, FaChartLine, FaFileAlt, 
  FaUserEdit, FaCog, FaUserShield, FaDoorOpen 
} from 'react-icons/fa';
import './Admin.css';

const Admin = () => {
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

    // Admin dashboard cards data
    const adminCards = [
        {
            title: "Manage Users",
            path: "/user-management",
            icon: <FaUsers />,
            description: "View, edit, and manage all user accounts"
        },
        {
            title: "Manage Contractors",
            path: "/contractors",
            icon: <FaHardHat />,
            description: "Oversee contractor profiles and services"
        },
        {
            title: "Manage House Models",
            path: "/house-models",
            icon: <FaHome />,
            description: "Control available house model designs"
        },
        {
            title: "Manage Lands",
            path: "/land-management",
            icon: <FaMap />,
            description: "Manage land listings and availability"
        },
        {
            title: "Manage Inquiries",
            path: "/contacts",
            icon: <FaEnvelope />,
            description: "Handle customer inquiries and messages"
        },
        {
            title: "Manage Materials",
            path: "/admin-material-estimation",
            icon: <FaBox />,
            description: "Oversee construction materials and estimates"
        },
        {
            title: "Add Material Values",
            path: "/add-material-values",
            icon: <FaPlusCircle />,
            description: "Add new material values and specifications"
        },
        {
            title: "Manage Appointments",
            path: "/admin-appointments",
            icon: <FaCalendarAlt />,
            description: "Schedule and manage customer appointments"
        },
        {
            title: "View Predictions",
            path: "/prediction-view",
            icon: <FaChartLine />,
            description: "Access prediction models and analytics"
        },
        {
            title: "Manage House Plans",
            path: "/admin-house-plan",
            icon: <FaFileAlt />,
            description: "Oversee house plan designs and documentation"
        },
        {
            title: "Update Users",
            path: "/update-users",
            icon: <FaUserEdit />,
            description: "Modify user roles and permissions"
        },
        {
            title: "Admin Settings",
            path: "/admin-settings",
            icon: <FaCog />,
            description: "Configure system settings and preferences"
        }
    ];

    return (
        <div className="admin-container">
            <div className="admin-content-box">
                <div className="admin-header">
                    <div className="admin-avatar"></div>
                    <h1 className="admin-title">
                        <FaUserShield className="title-icon" />
                        Welcome, Admin!
                    </h1>
                    <p className="admin-subtitle">Administrative Control Panel</p>
                </div>

                <section className="admin-section">
                    <h2 className="admin-section-title">Dashboard Overview</h2>
                    <p className="admin-description">
                        This is your central control panel. As an admin, you have comprehensive access to manage all aspects of the application. From here, you can oversee user accounts, manage property listings, maintain contractor information, handle inquiries, and much more. Your administrative tasks are streamlined for efficiency and complete oversight.
                    </p>
                </section>

                <section className="admin-section">
                    <h2 className="admin-section-title">Quick Access & Management</h2>
                    <div className="admin-buttons-grid">
                        {adminCards.map((card, index) => (
                            <Link 
                                to={card.path} 
                                key={index} 
                                className="admin-card"
                            >
                                <div className="card-icon">{card.icon}</div>
                                <h3 className="card-title">{card.title}</h3>
                                <p className="card-description">{card.description}</p>
                            </Link>
                        ))}
                    </div>
                </section>

                <div className="admin-footer">
                    <button
                        onClick={handleLogoutConfirm}
                        className="admin-logout-btn"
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

export default Admin;