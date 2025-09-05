import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, PlusCircle, CheckCircle, XCircle } from 'lucide-react';
import './Contractor.css';

const Contractors = () => {
    const [contractors, setContractors] = useState([]);
    const [newContractor, setNewContractor] = useState({
        name: '',
        description: '',
        specialty: '',
        contact_number: '',
        email: '',
        picture: null,
    });
    const [message, setMessage] = useState('');
    const [showAddConfirm, setShowAddConfirm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [contractorToDeleteId, setContractorToDeleteId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});

    // Fetch all contractors
    useEffect(() => {
        const fetchContractors = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/contractors');
                setContractors(response.data);
            } catch (error) {
                setMessage('Error fetching contractors');
            }
        };
        fetchContractors();
    }, []);

    const handleChange = (e) => {
        setNewContractor({
            ...newContractor,
            [e.target.name]: e.target.value,
        });
    };

    const handleFileChange = (e) => {
        setNewContractor({
            ...newContractor,
            picture: e.target.files[0],
        });
    };

    const validateForm = () => {
        const errors = {};
        if (!newContractor.name) errors.name = 'Name is required.';
        if (!newContractor.description) errors.description = 'Description is required.';
        if (!newContractor.specialty) errors.specialty = 'Specialty is required.';
        if (!newContractor.contact_number) errors.contact_number = 'Contact number is required.';
        if (!newContractor.email) errors.email = 'Email is required.';
        if (!newContractor.picture) errors.picture = 'Picture is required.';
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddConfirmation = (e) => {
        e.preventDefault();
        if (validateForm()) {
            setShowAddConfirm(true);
        }
    };

    const confirmAdd = async () => {
        setShowAddConfirm(false);
        setMessage('');

        const formData = new FormData();
        formData.append('name', newContractor.name);
        formData.append('description', newContractor.description);
        formData.append('specialty', newContractor.specialty);
        formData.append('contact_number', newContractor.contact_number);
        formData.append('email', newContractor.email);
        formData.append('picture', newContractor.picture);

        try {
            const response = await axios.post('http://localhost:5000/api/contractor', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setMessage(response.data.message);
            setNewContractor({ name: '', description: '', specialty: '', contact_number: '', email: '', picture: null });
            const res = await axios.get('http://localhost:5000/api/contractors');
            setContractors(res.data);
        } catch (error) {
            setMessage('Error adding contractor');
        }
    };

    const cancelAdd = () => {
        setShowAddConfirm(false);
    };

    const handleDeleteConfirmation = (id) => {
        setContractorToDeleteId(id);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        setShowDeleteConfirm(false);
        setMessage('');
        try {
            const response = await axios.delete(`http://localhost:5000/api/contractor/${contractorToDeleteId}`);
            setMessage(response.data.message);
            setContractors(contractors.filter((contractor) => contractor.id !== contractorToDeleteId));
        } catch (error) {
            setMessage('Error deleting contractor');
        } finally {
            setContractorToDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setContractorToDeleteId(null);
    };

    return (
        <div className="contractors-container">
            <h2>Manage Contractors</h2>
            {message && (
                <p className={message.includes('Error') ? 'error' : ''}>
                    {message}
                </p>
            )}

            {/* Add Contractor Form */}
            <div className="contractors-form">
                <h3>Add a New Contractor</h3>
                <form onSubmit={handleAddConfirmation}>
                    <input
                        type="text"
                        name="name"
                        placeholder="Contractor Name"
                        value={newContractor.name}
                        onChange={handleChange}
                        className={validationErrors.name ? 'error' : ''}
                    />
                    {validationErrors.name && <p className="error-text">{validationErrors.name}</p>}
                    
                    <input
                        type="text"
                        name="description"
                        placeholder="Description"
                        value={newContractor.description}
                        onChange={handleChange}
                        className={validationErrors.description ? 'error' : ''}
                    />
                    {validationErrors.description && <p className="error-text">{validationErrors.description}</p>}

                    <input
                        type="text"
                        name="specialty"
                        placeholder="Specialty"
                        value={newContractor.specialty}
                        onChange={handleChange}
                        className={validationErrors.specialty ? 'error' : ''}
                    />
                    {validationErrors.specialty && <p className="error-text">{validationErrors.specialty}</p>}

                    <input
                        type="text"
                        name="contact_number"
                        placeholder="Contact Number"
                        value={newContractor.contact_number}
                        onChange={handleChange}
                        className={validationErrors.contact_number ? 'error' : ''}
                    />
                    {validationErrors.contact_number && <p className="error-text">{validationErrors.contact_number}</p>}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={newContractor.email}
                        onChange={handleChange}
                        className={validationErrors.email ? 'error' : ''}
                    />
                    {validationErrors.email && <p className="error-text">{validationErrors.email}</p>}

                    <div className="file-input-container">
                        <label>Picture:</label>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            className={validationErrors.picture ? 'error' : ''}
                        />
                    </div>
                    {validationErrors.picture && <p className="error-text">{validationErrors.picture}</p>}

                    <button type="submit">
                        <PlusCircle size={20} />
                        <span>Add Contractor</span>
                    </button>
                </form>
            </div>

            {/* Display Contractors */}
            <div className="contractors-grid">
                {contractors.map((contractor) => (
                    <div key={contractor.id} className="contractor-card">
                        <img
                            src={`http://localhost:5000/${contractor.picture}`}
                            alt={contractor.name}
                            className="contractor-image"
                        />
                        <div className="contractor-info">
                            <h3 className="contractor-name">{contractor.name}</h3>
                            <p className="contractor-description">{contractor.description}</p>
                            <p className="contractor-specialty">Specialty: {contractor.specialty}</p>
                            <p className="contractor-contact">Contact: {contractor.contact_number}</p>
                            <p className="contractor-email">Email: {contractor.email}</p>
                            <button onClick={() => handleDeleteConfirmation(contractor.id)} className="contractor-delete-btn">
                                <Trash2 size={20} />
                                <span>Delete</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Confirmation Modal */}
            {showAddConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Addition</h3>
                        <p>Are you sure you want to add this new contractor?</p>
                        <div className="modal-buttons">
                            <button onClick={confirmAdd} className="confirm-btn">
                                <CheckCircle size={20} /> <span>Yes, Add</span>
                            </button>
                            <button onClick={cancelAdd} className="cancel-btn">
                                <XCircle size={20} /> <span>No, Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Deletion</h3>
                        <p>Are you sure you want to delete this contractor? This action cannot be undone.</p>
                        <div className="modal-buttons">
                            <button onClick={confirmDelete} className="delete-btn">
                                <Trash2 size={20} /> <span>Yes, Delete</span>
                            </button>
                            <button onClick={cancelDelete} className="cancel-btn">
                                <XCircle size={20} /> <span>No, Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Contractors;