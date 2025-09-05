import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AddAppointment.css'; // Import the CSS file

const AddAppointment = () => {
    const [appointment, setAppointment] = useState({
        contractor_name: '',
        customer_name: '',
        email: '',
        appointment_date: '',
        contact_number: ''
    });

    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAppointment({
            ...appointment,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMessage('Error: You must be logged in to add an appointment.');
            navigate('/login');
            return;
        }

        try {
            const res = await axios.post(
                'http://localhost:5000/api/appointments',
                appointment,
                {
                    headers: {
                        'x-auth-token': token,
                    },
                }
            );
            setMessage(res.data.message);
            setAppointment({
                contractor_name: '',
                customer_name: '',
                email: '',
                appointment_date: '',
                contact_number: ''
            });
        } catch (err) {
            console.error('Error adding appointment:', err.response?.data?.message || err.message);
            setMessage(err.response?.data?.message || 'Error adding appointment. Please try again.');

            if (err.response?.status === 401) {
                setMessage('Your session has expired. Please log in again.');
                localStorage.removeItem('token');
                localStorage.removeItem('userRole');
                localStorage.removeItem('userId');
                navigate('/login');
            }
        }
    };

    return (
        <div className="add-appointment-container">
            <div className="add-appointment-content-box">
                <h2 className="add-appointment-title">Add Appointment</h2>
                {message && (
                    <p className={`add-appointment-message ${message.includes('Error') ? 'error' : 'success'}`}>
                        {message}
                    </p>
                )}
                <form onSubmit={handleSubmit} className="add-appointment-form">
                    <div className="add-appointment-form-group">
                        <label>Contractor Name</label>
                        <input
                            type="text"
                            name="contractor_name"
                            value={appointment.contractor_name}
                            onChange={handleChange}
                            required
                            className="add-appointment-input"
                            placeholder="Enter contractor name"
                        />
                    </div>

                    <div className="add-appointment-form-group">
                        <label>Customer Name</label>
                        <input
                            type="text"
                            name="customer_name"
                            value={appointment.customer_name}
                            onChange={handleChange}
                            required
                            className="add-appointment-input"
                            placeholder="Enter customer name"
                        />
                    </div>

                    <div className="add-appointment-form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={appointment.email}
                            onChange={handleChange}
                            required
                            className="add-appointment-input"
                            placeholder="Enter email address"
                        />
                    </div>

                    <div className="add-appointment-form-group">
                        <label>Appointment Date</label>
                        <input
                            type="date"
                            name="appointment_date"
                            value={appointment.appointment_date}
                            onChange={handleChange}
                            required
                            className="add-appointment-input"
                        />
                    </div>

                    <div className="add-appointment-form-group">
                        <label>Contact Number</label>
                        <input
                            type="text"
                            name="contact_number"
                            value={appointment.contact_number}
                            onChange={handleChange}
                            className="add-appointment-input"
                            placeholder="Enter contact number"
                        />
                    </div>

                    <button type="submit" className="add-appointment-button">
                        Submit Appointment
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddAppointment;