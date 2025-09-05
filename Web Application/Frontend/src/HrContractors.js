import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';
import './HrContractors.css';

const HrContractors = () => {
    const [contractors, setContractors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [editingContractor, setEditingContractor] = useState(null);
    const [editFormData, setEditFormData] = useState({
        name: '',
        description: '',
        specialty: '',
        contact_number: '',
        email: '',
        picture: null,
        currentPicturePath: ''
    });
    const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);
    const [editValidationErrors, setEditValidationErrors] = useState({});

    const fetchContractors = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:5000/api/contractors');
            setContractors(response.data);
        } catch (err) {
            console.error('Error fetching contractors:', err.response?.data?.message || err.message);
            setError(err.response?.data?.message || 'Failed to fetch contractors.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContractors();
    }, []);

    const handleEditClick = (contractor) => {
        setEditingContractor(contractor.id);
        setEditFormData({
            name: contractor.name,
            description: contractor.description,
            specialty: contractor.specialty,
            contact_number: contractor.contact_number,
            email: contractor.email,
            picture: null,
            currentPicturePath: contractor.picture
        });
        setMessage('');
        setEditValidationErrors({});
    };

    const handleEditFormChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'picture') {
            setEditFormData({ ...editFormData, picture: files[0] });
        } else {
            setEditFormData({ ...editFormData, [name]: value });
        }
    };

    const validateEditForm = () => {
        const errors = {};
        if (!editFormData.name) errors.name = "Name is required.";
        if (!editFormData.description) errors.description = "Description is required.";
        if (!editFormData.specialty) errors.specialty = "Specialty is required.";
        if (!editFormData.contact_number) errors.contact_number = "Contact number is required.";
        if (!editFormData.email) errors.email = "Email is required.";
        setEditValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleUpdateConfirmation = (e) => {
        e.preventDefault();
        if (validateEditForm()) {
            setShowUpdateConfirm(true);
        }
    };

    const confirmUpdate = async () => {
        setShowUpdateConfirm(false);
        setMessage('');
        
        const formData = new FormData();
        formData.append('name', editFormData.name);
        formData.append('description', editFormData.description);
        formData.append('specialty', editFormData.specialty);
        formData.append('contact_number', editFormData.contact_number);
        formData.append('email', editFormData.email);

        if (editFormData.picture) {
            formData.append('picture', editFormData.picture);
        } else {
            formData.append('picture', editFormData.currentPicturePath);
        }

        try {
            const response = await axios.put(`http://localhost:5000/api/contractor/${editingContractor}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setMessage(response.data.message);
            setEditingContractor(null);
            fetchContractors();
        } catch (err) {
            console.error('Error updating contractor:', err.response?.data?.message || err.message);
            setMessage(err.response?.data?.message || 'Error updating contractor. Please try again.');
        }
    };

    const cancelUpdate = () => {
        setShowUpdateConfirm(false);
    };

    const handleCancelEdit = () => {
        setEditingContractor(null);
        setMessage('');
        setEditValidationErrors({});
    };

    if (loading) {
        return (
            <div className="hr-contractors-loading">
                <p>Loading contractors...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="hr-contractors-error">
                <p>Error</p>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="hr-contractors-container">
            <h1>HR - Manage Contractors</h1>

            {message && (
                <p className={message.includes('Error') ? 'error' : ''}>
                    {message}
                </p>
            )}

            {editingContractor && (
                <div className="hr-contractors-edit-form">
                    <h3>Edit Contractor (ID: {editingContractor})</h3>
                    <form onSubmit={handleUpdateConfirmation}>
                        <div className="form-grid">
                            <div>
                                <label htmlFor="edit-name">Name</label>
                                <input
                                    type="text"
                                    id="edit-name"
                                    name="name"
                                    value={editFormData.name}
                                    onChange={handleEditFormChange}
                                    className={editValidationErrors.name ? 'error' : ''}
                                    required
                                />
                                {editValidationErrors.name && <p className="error-text">{editValidationErrors.name}</p>}
                            </div>
                            <div>
                                <label htmlFor="edit-specialty">Specialty</label>
                                <input
                                    type="text"
                                    id="edit-specialty"
                                    name="specialty"
                                    value={editFormData.specialty}
                                    onChange={handleEditFormChange}
                                    className={editValidationErrors.specialty ? 'error' : ''}
                                    required
                                />
                                {editValidationErrors.specialty && <p className="error-text">{editValidationErrors.specialty}</p>}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="edit-description">Description</label>
                            <textarea
                                id="edit-description"
                                name="description"
                                value={editFormData.description}
                                onChange={handleEditFormChange}
                                className={editValidationErrors.description ? 'error' : ''}
                                rows="3"
                                required
                            ></textarea>
                            {editValidationErrors.description && <p className="error-text">{editValidationErrors.description}</p>}
                        </div>
                        <div className="form-grid">
                            <div>
                                <label htmlFor="edit-contact-number">Contact Number</label>
                                <input
                                    type="text"
                                    id="edit-contact-number"
                                    name="contact_number"
                                    value={editFormData.contact_number}
                                    onChange={handleEditFormChange}
                                    className={editValidationErrors.contact_number ? 'error' : ''}
                                    required
                                />
                                {editValidationErrors.contact_number && <p className="error-text">{editValidationErrors.contact_number}</p>}
                            </div>
                            <div>
                                <label htmlFor="edit-email">Email</label>
                                <input
                                    type="email"
                                    id="edit-email"
                                    name="email"
                                    value={editFormData.email}
                                    onChange={handleEditFormChange}
                                    className={editValidationErrors.email ? 'error' : ''}
                                    required
                                />
                                {editValidationErrors.email && <p className="error-text">{editValidationErrors.email}</p>}
                            </div>
                        </div>
                        <div>
                            <label>Current Picture</label>
                            {editFormData.currentPicturePath ? (
                                <img
                                    src={`http://localhost:5000/${editFormData.currentPicturePath.replace(/\\/g, '/')}`}
                                    alt="Current Contractor"
                                    className="current-picture"
                                    onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/96x96/cccccc/333333?text=No+Image"; }}
                                />
                            ) : (
                                <p className="no-picture">No current picture.</p>
                            )}
                            <label htmlFor="edit-picture">Change Picture (Optional)</label>
                            <input
                                type="file"
                                id="edit-picture"
                                name="picture"
                                accept="image/*"
                                onChange={handleEditFormChange}
                            />
                        </div>
                        <div className="form-buttons">
                            <button type="button" onClick={handleCancelEdit} className="cancel-btn">
                                Cancel
                            </button>
                            <button type="submit" className="update-btn">
                                <Pencil size={18} />
                                <span>Update Contractor</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {contractors.length === 0 ? (
                <p className="no-contractors">No contractors found.</p>
            ) : (
                <div className="contractors-table-container">
                    <table className="contractors-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Picture</th>
                                <th>Description</th>
                                <th>Specialty</th>
                                <th>Contact No.</th>
                                <th>Email</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contractors.map((contractor) => (
                                <tr key={contractor.id}>
                                    <td>{contractor.id}</td>
                                    <td>{contractor.name}</td>
                                    <td>
                                        {contractor.picture ? (
                                            <img
                                                src={`http://localhost:5000/${contractor.picture.replace(/\\/g, '/')}`}
                                                alt={contractor.name}
                                                className="contractor-picture"
                                                onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/60x60/cccccc/000000?text=No+Image"; }}
                                            />
                                        ) : (
                                            <span className="no-image">No Image</span>
                                        )}
                                    </td>
                                    <td>{contractor.description}</td>
                                    <td>{contractor.specialty}</td>
                                    <td>{contractor.contact_number}</td>
                                    <td>{contractor.email}</td>
                                    <td>
                                        <button
                                            onClick={() => handleEditClick(contractor)}
                                            className="edit-btn"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Update Confirmation Modal */}
            {showUpdateConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Update</h3>
                        <p>Are you sure you want to update this contractor's information?</p>
                        <div className="modal-buttons">
                            <button
                                onClick={confirmUpdate}
                                className="confirm-btn"
                            >
                                <CheckCircle size={20} /> <span>Yes, Update</span>
                            </button>
                            <button
                                onClick={cancelUpdate}
                                className="cancel-btn"
                            >
                                <XCircle size={20} /> <span>No, Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HrContractors;