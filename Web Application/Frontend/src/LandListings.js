// frontend/components/LandListings.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, PlusCircle, CheckCircle, XCircle } from 'lucide-react';
import './LandListings.css';

const LandListings = () => {
    const [lands, setLands] = useState([]);
    const [form, setForm] = useState({ title: '', description: '', location: '', price: '', perches: '', picture: null });
    const [message, setMessage] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showAddConfirm, setShowAddConfirm] = useState(false);
    const [landToDeleteId, setLandToDeleteId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});

    useEffect(() => {
        fetchLands();
    }, []);

    const fetchLands = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/lands');
            setLands(res.data);
        } catch {
            setMessage('Failed to fetch land listings.');
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleFile = (e) => setForm({ ...form, picture: e.target.files[0] });

    const validateForm = () => {
        const errors = {};
        if (!form.title) errors.title = "Title is required.";
        if (!form.description) errors.description = "Description is required.";
        if (!form.location) errors.location = "Location is required.";
        if (!form.price) errors.price = "Price is required.";
        if (!form.perches) errors.perches = "Perches are required.";
        if (!form.picture) errors.picture = "Picture is required.";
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
        const data = new FormData();
        Object.entries(form).forEach(([key, val]) => data.append(key, val));

        try {
            await axios.post('http://localhost:5000/api/land', data);
            setMessage('Land listing added successfully!');
            setForm({ title: '', description: '', location: '', price: '', perches: '', picture: null });
            fetchLands();
        } catch {
            setMessage('Failed to add land listing.');
        }
    };

    const cancelAdd = () => {
        setShowAddConfirm(false);
    };

    const handleDeleteConfirmation = (id) => {
        setLandToDeleteId(id);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        setShowDeleteConfirm(false);
        setMessage('');
        try {
            await axios.delete(`http://localhost:5000/api/land/${landToDeleteId}`);
            setMessage('Land listing deleted successfully!');
            fetchLands();
        } catch {
            setMessage('Failed to delete land listing.');
        } finally {
            setLandToDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setLandToDeleteId(null);
    };

    return (
        <div className="land-listings-container">
            <h2>Manage Land Listings</h2>
            {message && (
                <p className={message.includes('Failed') ? 'error' : ''}>
                    {message}
                </p>
            )}

            <div className="land-listings-form">
                <h3>Add New Land Listing</h3>
                <form onSubmit={handleAddConfirmation}>
                    <input 
                        name="title" 
                        placeholder="Title" 
                        value={form.title} 
                        onChange={handleChange} 
                        className={validationErrors.title ? 'error' : ''}
                    />
                    {validationErrors.title && <p className="error-text">{validationErrors.title}</p>}
                    
                    <input 
                        name="description" 
                        placeholder="Description" 
                        value={form.description} 
                        onChange={handleChange} 
                        className={validationErrors.description ? 'error' : ''}
                    />
                    {validationErrors.description && <p className="error-text">{validationErrors.description}</p>}

                    <input 
                        name="location" 
                        placeholder="Location" 
                        value={form.location} 
                        onChange={handleChange} 
                        className={validationErrors.location ? 'error' : ''}
                    />
                    {validationErrors.location && <p className="error-text">{validationErrors.location}</p>}

                    <input 
                        name="price" 
                        placeholder="Price" 
                        value={form.price} 
                        onChange={handleChange} 
                        className={validationErrors.price ? 'error' : ''}
                    />
                    {validationErrors.price && <p className="error-text">{validationErrors.price}</p>}
                    
                    <input 
                        name="perches" 
                        placeholder="Perches" 
                        value={form.perches} 
                        onChange={handleChange} 
                        className={validationErrors.perches ? 'error' : ''}
                    />
                    {validationErrors.perches && <p className="error-text">{validationErrors.perches}</p>}
                    
                    <div className="file-input-container">
                        <label>Picture:</label>
                        <input 
                            type="file" 
                            onChange={handleFile} 
                            className={validationErrors.picture ? 'error' : ''}
                        />
                    </div>
                    {validationErrors.picture && <p className="error-text">{validationErrors.picture}</p>}
                    
                    <button type="submit">Add Listing</button>
                </form>
            </div>

            <div className="land-listings-grid">
                {lands.map(land => (
                    <div key={land.id} className="land-listing-card">
                        <img 
                            src={`http://localhost:5000/${land.picture}`} 
                            alt={land.title} 
                            className="land-listing-image" 
                        />
                        <div className="land-listing-info">
                            <h4 className="land-listing-title">{land.title}</h4>
                            <p className="land-listing-description">{land.description}</p>
                            <p className="land-listing-location">{land.location}</p>
                            <p className="land-listing-price-perches">{land.perches} perches | Rs. {land.price}</p>
                            <button 
                                onClick={() => handleDeleteConfirmation(land.id)} 
                                className="land-listing-delete-btn"
                            >
                                Delete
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
                        <p>Are you sure you want to add this new land listing?</p>
                        <div className="modal-buttons">
                            <button onClick={confirmAdd} className="confirm-btn">
                                <CheckCircle size={20} /> Yes, Add
                            </button>
                            <button onClick={cancelAdd} className="cancel-btn">
                                <XCircle size={20} /> No, Cancel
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
                        <p>Are you sure you want to delete this land listing? This action cannot be undone.</p>
                        <div className="modal-buttons">
                            <button onClick={confirmDelete} className="delete-btn">
                                <Trash2 size={20} /> Yes, Delete
                            </button>
                            <button onClick={cancelDelete} className="cancel-btn">
                                <XCircle size={20} /> No, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandListings;