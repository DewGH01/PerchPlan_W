import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, PlusCircle, CheckCircle, XCircle } from 'lucide-react';
import './HouseModels.css';

const HouseModels = () => {
    const [houseModels, setHouseModels] = useState([]);
    const [newHouse, setNewHouse] = useState({
        name: '',
        description: '',
        perch: '',
        price: '',
        picture: null,
    });
    const [message, setMessage] = useState('');
    const [showAddConfirm, setShowAddConfirm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [houseModelToDeleteId, setHouseModelToDeleteId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});

    // Fetch all house models
    useEffect(() => {
        const fetchHouseModels = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/house-models');
                setHouseModels(response.data);
            } catch (error) {
                setMessage('Error fetching house models');
            }
        };
        fetchHouseModels();
    }, []);

    // Handle form input change
    const handleChange = (e) => {
        setNewHouse({
            ...newHouse,
            [e.target.name]: e.target.value,
        });
    };

    const handleFileChange = (e) => {
        setNewHouse({
            ...newHouse,
            picture: e.target.files[0],
        });
    };

    const validateForm = () => {
        const errors = {};
        if (!newHouse.name) errors.name = "House name is required.";
        if (!newHouse.description) errors.description = "Description is required.";
        if (!newHouse.perch) errors.perch = "Perch is required.";
        if (!newHouse.price) errors.price = "Price is required.";
        if (!newHouse.picture) errors.picture = "Picture is required.";
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddConfirmation = (e) => {
        e.preventDefault();
        if (validateForm()) {
            setShowAddConfirm(true);
        }
    };

    // Add new house model
    const confirmAdd = async () => {
        setShowAddConfirm(false);
        setMessage('');

        const formData = new FormData();
        formData.append('name', newHouse.name);
        formData.append('description', newHouse.description);
        formData.append('perch', newHouse.perch);
        formData.append('price', newHouse.price);
        formData.append('picture', newHouse.picture);

        try {
            const response = await axios.post('http://localhost:5000/api/house-model', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setMessage(response.data.message);
            setNewHouse({ name: '', description: '', perch: '', price: '', picture: null });
            const res = await axios.get('http://localhost:5000/api/house-models');
            setHouseModels(res.data);
        } catch (error) {
            setMessage('Error adding house model');
        }
    };

    const cancelAdd = () => {
        setShowAddConfirm(false);
    };

    // Handle delete house model
    const handleDeleteConfirmation = (id) => {
        setHouseModelToDeleteId(id);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        setShowDeleteConfirm(false);
        setMessage('');
        try {
            const response = await axios.delete(`http://localhost:5000/api/house-model/${houseModelToDeleteId}`);
            setMessage(response.data.message);
            setHouseModels(houseModels.filter((model) => model.id !== houseModelToDeleteId));
        } catch (error) {
            setMessage('Error deleting house model');
        } finally {
            setHouseModelToDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setHouseModelToDeleteId(null);
    };

    return (
        <div className="house-models-container">
            <h2>Manage House Models</h2>
            {message && (
                <p className={message.includes('Error') ? 'error' : ''}>
                    {message}
                </p>
            )}

            {/* Add House Model Form */}
            <div className="house-models-form">
                <h3>Add a New House Model</h3>
                <form onSubmit={handleAddConfirmation}>
                    <input
                        type="text"
                        name="name"
                        placeholder="House Name"
                        value={newHouse.name}
                        onChange={handleChange}
                        className={validationErrors.name ? 'error' : ''}
                    />
                    {validationErrors.name && <p className="error-text">{validationErrors.name}</p>}
                    
                    <input
                        type="text"
                        name="description"
                        placeholder="Description"
                        value={newHouse.description}
                        onChange={handleChange}
                        className={validationErrors.description ? 'error' : ''}
                    />
                    {validationErrors.description && <p className="error-text">{validationErrors.description}</p>}

                    <input
                        type="number"
                        name="perch"
                        placeholder="Perch"
                        value={newHouse.perch}
                        onChange={handleChange}
                        className={validationErrors.perch ? 'error' : ''}
                    />
                    {validationErrors.perch && <p className="error-text">{validationErrors.perch}</p>}

                    <input
                        type="number"
                        name="price"
                        placeholder="Price"
                        value={newHouse.price}
                        onChange={handleChange}
                        className={validationErrors.price ? 'error' : ''}
                    />
                    {validationErrors.price && <p className="error-text">{validationErrors.price}</p>}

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
                        <span>Add House Model</span>
                    </button>
                </form>
            </div>

            {/* Display House Models */}
            <div className="house-models-grid">
                {houseModels.map((model) => (
                    <div key={model.id} className="house-model-card">
                        <img 
                            src={`http://localhost:5000/${model.picture}`} 
                            alt={model.name} 
                            className="house-model-image" 
                        />
                        <div className="house-model-info">
                            <h3 className="house-model-name">{model.name}</h3>
                            <p className="house-model-description">{model.description}</p>
                            <p className="house-model-price">Price: ${model.price}</p>
                            <p className="house-model-perch">Perch: {model.perch}</p>
                            <button 
                                onClick={() => handleDeleteConfirmation(model.id)} 
                                className="house-model-delete-btn"
                            >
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
                        <p>Are you sure you want to add this new house model?</p>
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
                        <p>Are you sure you want to delete this house model? This action cannot be undone.</p>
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

export default HouseModels;