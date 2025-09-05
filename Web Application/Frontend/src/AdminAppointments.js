import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTrash, FaEye, FaCalendarCheck, FaUser, FaEnvelope, FaPhone, FaIdBadge, FaCheckCircle, FaTimesCircle, FaExclamationTriangle } from 'react-icons/fa';
import './AdminAppointments.css';

const AdminAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [appointmentToDelete, setAppointmentToDelete] = useState(null);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    // Fetch appointments when the component mounts
    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        setLoading(true);
        setError('');
        setMessage('');
        try {
            const response = await axios.get('http://localhost:5000/api/appointments');
            setAppointments(response.data);
        } catch (err) {
            console.error('Error fetching appointments:', err.response?.data?.message || err.message);
            setError(err.response?.data?.message || 'Error fetching appointments. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteConfirmation = (id) => {
        setAppointmentToDelete(id);
        setShowDeleteConfirm(true);
    };

    const handleViewDetails = (appointment) => {
        setSelectedAppointment(appointment);
        setShowDetailsModal(true);
    };

    const confirmDeletion = async () => {
        setMessage('');
        try {
            const response = await axios.put(`http://localhost:5000/api/appointments/${appointmentToDelete}`);
            setMessage(response.data.message);
            setAppointments(appointments.filter((appointment) => appointment.id !== appointmentToDelete));
        } catch (err) {
            console.error('Error deleting appointment:', err.response?.data?.message || err.message);
            setMessage(err.response?.data?.message || 'Error deleting appointment. Please try again.');
        } finally {
            setAppointmentToDelete(null);
            setShowDeleteConfirm(false);
        }
    };

    const cancelDeletion = () => {
        setAppointmentToDelete(null);
        setShowDeleteConfirm(false);
    };

    const closeDetailsModal = () => {
        setSelectedAppointment(null);
        setShowDetailsModal(false);
    };

    if (loading) {
        return (
            <div className="admin-appointments-container">
                <div className="admin-appointments-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading appointments...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-appointments-container">
                <div className="admin-appointments-error">
                    <FaExclamationTriangle className="error-icon" />
                    <p>Error: {error}</p>
                    <button onClick={fetchAppointments} className="retry-button">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-appointments-container">
            <div className="admin-appointments-box">
                <div className="admin-appointments-header">
                    <h1 className="admin-appointments-title">
                        <FaCalendarCheck className="title-icon" />
                        Appointment Management
                    </h1>
                    <p className="admin-appointments-subtitle">View and manage all appointments</p>
                </div>

                {message && (
                    <div className={`admin-appointments-message ${message.includes('Error') ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}

                {appointments.length === 0 ? (
                    <div className="no-appointments">
                        <FaCalendarCheck className="no-appointments-icon" />
                        <p>No appointments found.</p>
                    </div>
                ) : (
                    <div className="appointments-table-container">
                        <table className="appointments-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Contractor</th>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Date</th>
                                    <th>Contact</th>
                                    <th>User ID</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map((appointment) => (
                                    <tr key={appointment.id}>
                                        <td>{appointment.id}</td>
                                        <td>{appointment.contractor_name}</td>
                                        <td>{appointment.customer_name}</td>
                                        <td>{appointment.email}</td>
                                        <td>{new Date(appointment.appointment_date).toLocaleDateString()}</td>
                                        <td>{appointment.contact_number}</td>
                                        <td>{appointment.user_id}</td>
                                        <td>
                                            <span className={`status-badge ${appointment.status === 1 ? 'active' : 'inactive'}`}>
                                                {appointment.status === 1 ? 
                                                    <><FaCheckCircle /> Active</> : 
                                                    <><FaTimesCircle /> Inactive</>
                                                }
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    onClick={() => handleViewDetails(appointment)}
                                                    className="view-button"
                                                    title="View Details"
                                                >
                                                    <FaEye />
                                                </button>
                                                {appointment.status === 1 && (
                                                    <button
                                                        onClick={() => handleDeleteConfirmation(appointment.id)}
                                                        className="delete-button"
                                                        title="Delete Appointment"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-overlay">
                    <div className="confirmation-modal">
                        <div className="modal-icon warning">
                            <FaExclamationTriangle />
                        </div>
                        <h3 className="modal-title">Confirm Deletion</h3>
                        <p className="modal-text">Are you sure you want to delete this appointment? This action cannot be undone.</p>
                        <div className="modal-buttons">
                            <button
                                onClick={confirmDeletion}
                                className="modal-btn confirm-btn"
                            >
                                Yes, Delete
                            </button>
                            <button
                                onClick={cancelDeletion}
                                className="modal-btn cancel-btn"
                            >
                                No, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Appointment Details Modal */}
            {showDetailsModal && selectedAppointment && (
                <div className="modal-overlay">
                    <div className="details-modal">
                        <div className="modal-header">
                            <h3 className="modal-title">Appointment Details</h3>
                            <button onClick={closeDetailsModal} className="close-button">&times;</button>
                        </div>
                        <div className="modal-content">
                            <div className="detail-item">
                                <FaIdBadge className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">ID</span>
                                    <span className="detail-value">{selectedAppointment.id}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaUser className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Contractor</span>
                                    <span className="detail-value">{selectedAppointment.contractor_name}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaUser className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Customer</span>
                                    <span className="detail-value">{selectedAppointment.customer_name}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaEnvelope className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Email</span>
                                    <span className="detail-value">{selectedAppointment.email}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaCalendarCheck className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Date</span>
                                    <span className="detail-value">
                                        {new Date(selectedAppointment.appointment_date).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaPhone className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Contact</span>
                                    <span className="detail-value">{selectedAppointment.contact_number}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaIdBadge className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">User ID</span>
                                    <span className="detail-value">{selectedAppointment.user_id}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <div className="detail-content">
                                    <span className="detail-label">Status</span>
                                    <span className={`status-badge ${selectedAppointment.status === 1 ? 'active' : 'inactive'}`}>
                                        {selectedAppointment.status === 1 ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminAppointments;