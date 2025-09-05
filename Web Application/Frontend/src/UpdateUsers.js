import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaEdit, FaSave, FaTimes, FaEye, FaEyeSlash, FaUser, FaEnvelope, FaKey, FaUserTag } from 'react-icons/fa';
import './UpdateUsers.css';

const UpdateUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updateForm, setUpdateForm] = useState(null);
    const [message, setMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:5000/api/users/viewall');
            setUsers(response.data);
            setMessage('');
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Failed to fetch users. Please ensure the backend is running.');
            setMessage('Failed to fetch users.');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (user) => {
        setUpdateForm({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            password: '',
        });
        setMessage('');
        setSuccessMessage('');
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUpdateForm({
            ...updateForm,
            [name]: value,
        });
    };

    const handleSubmitUpdate = async (e) => {
        e.preventDefault();
        setMessage('');
        if (!updateForm || !updateForm.id) {
            setMessage('No user selected for update.');
            return;
        }

        // Frontend validation
        if (!updateForm.username.trim()) {
            setMessage('Username is required.');
            return;
        }

        if (!updateForm.email.trim()) {
            setMessage('Email is required.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateForm.email)) {
            setMessage('Please enter a valid email address.');
            return;
        }

        if (updateForm.password && updateForm.password.length < 6) {
            setMessage('Password must be at least 6 characters long.');
            return;
        }

        try {
            const dataToSend = { ...updateForm };
            if (dataToSend.password === '') {
                delete dataToSend.password;
            }

            const response = await axios.put(`http://localhost:5000/api/users/update/${updateForm.id}`, dataToSend);
            setSuccessMessage(response.data.message || 'User updated successfully!');
            setMessage('');
            setUpdateForm(null);
            fetchUsers();
            
            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
        } catch (err) {
            console.error('Error updating user:', err.response?.data?.error || err.message);
            setMessage(err.response?.data?.message || 'Error updating user.');
        }
    };

    if (loading) {
        return (
            <div className="update-users-container">
                <div className="update-users-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading users...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="update-users-container">
                <div className="update-users-error">
                    <p>{error}</p>
                    <button onClick={fetchUsers} className="retry-button">Retry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="update-users-container">
            <div className="update-users-box">
                <h1 className="update-users-title">
                    <FaUser className="title-icon" />
                    Manage Users
                </h1>

                {successMessage && (
                    <div className="update-users-success-message">
                        <div className="success-icon">✓</div>
                        {successMessage}
                    </div>
                )}

                {message && (
                    <div className="update-users-message error">
                        {message}
                    </div>
                )}

                <div className="users-table-container">
                    <h2 className="users-table-title">Current Users</h2>
                    {users.length === 0 ? (
                        <p className="no-users-message">No users found.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.username}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className={`role-badge ${user.role}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleEditClick(user)}
                                                className="edit-button"
                                            >
                                                <FaEdit className="button-icon" />
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {updateForm && (
                    <div className="update-form-container">
                        <h2 className="update-form-title">
                            Update User: {updateForm.username} (ID: {updateForm.id})
                        </h2>
                        <form onSubmit={handleSubmitUpdate} className="update-form">
                            <div className="form-group">
                                <label htmlFor="username" className="form-label">
                                    <FaUser className="input-icon" />
                                    Username:
                                </label>
                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={updateForm.username}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email" className="form-label">
                                    <FaEnvelope className="input-icon" />
                                    Email:
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={updateForm.email}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="role" className="form-label">
                                    <FaUserTag className="input-icon" />
                                    Role:
                                </label>
                                <select
                                    id="role"
                                    name="role"
                                    value={updateForm.role}
                                    onChange={handleChange}
                                    className="form-select"
                                    required
                                >
                                    <option value="customer">Customer</option>
                                    <option value="hr">HR</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="password" className="form-label">
                                    <FaKey className="input-icon" />
                                    New Password (leave blank to keep current):
                                </label>
                                <div className="password-input-container">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        value={updateForm.password}
                                        onChange={handleChange}
                                        className="form-input"
                                        placeholder="Enter new password"
                                    />
                                    <span 
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </span>
                                </div>
                            </div>
                            <div className="form-buttons">
                                <button
                                    type="submit"
                                    className="save-button"
                                >
                                    <FaSave className="button-icon" />
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setUpdateForm(null)}
                                    className="cancel-button"
                                >
                                    <FaTimes className="button-icon" />
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UpdateUsers;