import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './HrAppointments.css';

const HrAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState(''); // For success/error messages from email sending
    const navigate = useNavigate();

    const fetchAppointments = async () => {
        setLoading(true);
        setError('');
        setMessage(''); // Clear message on new fetch
        try {
            // Backend is unprotected, so no headers needed
            const response = await axios.get('http://localhost:5000/api/appointments');
            setAppointments(response.data);
        } catch (err) {
            console.error('Error fetching appointments:', err.response?.data?.message || err.message);
            setError(err.response?.data?.message || 'Error fetching appointments. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []); // Empty dependency array means this runs once on component mount

    const handleSendConfirmationEmail = async (appointmentDetails) => {
        setMessage(''); // Clear previous messages
        const confirmSend = window.confirm(`Are you sure you want to send a confirmation email to ${appointmentDetails.email}?`);
        if (!confirmSend) return;

        try {
            // This URL remains the same, but the backend now handles it in emailController.js
            const res = await axios.post('http://localhost:5000/api/appointments/send-email', {
                customer_name: appointmentDetails.customer_name,
                email: appointmentDetails.email,
                appointment_date: appointmentDetails.appointment_date,
                contractor_name: appointmentDetails.contractor_name,
                contact_number: appointmentDetails.contact_number
            });
            setMessage(res.data.message);
        } catch (err) {
            console.error('Error sending email:', err.response?.data?.message || err.message);
            setMessage(err.response?.data?.message || 'Failed to send email. Please check backend logs.');
        }
    };

    if (loading) {
        return (
            <div className="hr-appointments-loading">
                <p>Loading appointments...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="hr-appointments-error">
                    Error: {error} 
            </div>
        );
    }

    return (
        <div className="hr-appointments-container">
            <div className="hr-appointments-content">
                <h2 className="hr-appointments-title">HR - View Appointments</h2>
                {message && (
                <p className={`hr-appointments-message ${message.includes('Error') ? 'error' : 'success'}`}>
                    {message}
                </p>
            )}

                {appointments.length === 0 ? (
                    <p className="hr-appointments-empty-message">No appointments found.</p>
                ) : (
                    <div className="hr-appointments-table-container">
                        <table className="hr-appointments-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Contractor Name</th>
                                    <th>Customer Name</th>
                                    <th>Email</th>
                                    <th>Appointment Date</th>
                                    <th>Contact Number</th>
                                    <th>User ID</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map((appointment) => (
                                    <tr key={appointment.id} >
                                        <td>{appointment.id}</td>
                                        <td>{appointment.contractor_name}</td>
                                        <td>{appointment.customer_name}</td>
                                        <td>{appointment.email}</td>
                                        <td>
                                            {new Date(appointment.appointment_date).toLocaleDateString()}
                                        </td>
                                        <td>{appointment.contact_number}</td>
                                        <td>{appointment.user_id}</td>
                                        <td>
                                        <span className={`hr-appointments-status ${appointment.status === 1 ? 'active' : 'inactive'}`}>
                                            {appointment.status === 1 ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                        <td>
                                            <button
                                                onClick={() => handleSendConfirmationEmail(appointment)}
                                                className="hr-appointments-action-btn"
                                            >
                                                Send Email
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HrAppointments;
