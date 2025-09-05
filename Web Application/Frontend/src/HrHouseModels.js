import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle } from 'lucide-react';
import './HrHouseModels.css';

const HrHouseModels = () => {
    const [houseModels, setHouseModels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [editingModel, setEditingModel] = useState(null);
    const [editFormData, setEditFormData] = useState({
        name: '',
        description: '',
        perch: '',
        price: '',
        picture: null,
        currentPicturePath: ''
    });
    const [showConfirmation, setShowConfirmation] = useState(false);

    const fetchHouseModels = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:5000/api/house-models');
            setHouseModels(response.data);
        } catch (err) {
            console.error('Error fetching house models:', err.response?.data?.message || err.message);
            setError(err.response?.data?.message || 'Failed to fetch house models.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHouseModels();
    }, []);

    const handleEditClick = (model) => {
        setEditingModel(model.id);
        setEditFormData({
            name: model.name,
            description: model.description,
            perch: model.perch,
            price: model.price,
            picture: null,
            currentPicturePath: model.picture
        });
        setMessage('');
        setShowConfirmation(false);
    };

    const handleEditFormChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'picture') {
            setEditFormData({ ...editFormData, picture: files[0] });
        } else {
            setEditFormData({ ...editFormData, [name]: value });
        }
    };

    const validateForm = () => {
        const { name, description, perch, price, picture } = editFormData;
        if (!name.trim() || !description.trim() || !perch || !price) {
            setMessage('Error: All fields are required.');
            return false;
        }
        if (perch <= 0) {
            setMessage('Error: Perch must be a positive number.');
            return false;
        }
        if (price <= 0) {
            setMessage('Error: Price must be a positive number.');
            return false;
        }
        if (picture && picture.size > 2 * 1024 * 1024) {
            setMessage('Error: Image size should not exceed 2MB.');
            return false;
        }
        return true;
    };

    const handlePreUpdateSubmit = (e) => {
        e.preventDefault();
        setMessage('');
        if (validateForm()) {
            setShowConfirmation(true);
        }
    };

    const handleUpdateSubmit = async () => {
        setMessage('');
        setShowConfirmation(false);

        const formData = new FormData();
        formData.append('name', editFormData.name);
        formData.append('description', editFormData.description);
        formData.append('perch', editFormData.perch);
        formData.append('price', editFormData.price);

        if (editFormData.picture) {
            formData.append('picture', editFormData.picture);
        } else {
            formData.append('picture', editFormData.currentPicturePath);
        }

        try {
            const response = await axios.put(`http://localhost:5000/api/house-model/${editingModel}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setMessage(response.data.message);
            setEditingModel(null);
            fetchHouseModels();
        } catch (err) {
            console.error('Error updating house model:', err.response?.data?.message || err.message);
            setMessage(err.response?.data?.message || 'Error updating house model. Please try again.');
        }
    };

    const handleCancel = () => {
        setEditingModel(null);
        setShowConfirmation(false);
        setMessage('');
    };

    if (loading) {
        return (
            <div className="hr-house-models-loading">
                <p>Loading house models...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="hr-house-models-error">
                <p>Error</p>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="hr-house-models-container">
            <h1>HR - Manage House Models</h1>

            {message && (
                <p className={message.includes('Error') ? 'error' : ''}>
                    {message}
                </p>
            )}

            {editingModel && (
                <div className="hr-house-models-edit-form">
                    <h3>Edit House Model (ID: {editingModel})</h3>
                    <form onSubmit={handlePreUpdateSubmit}>
                        <div className="form-grid">
                            <div>
                                <label htmlFor="edit-name">Name</label>
                                <input
                                    type="text"
                                    id="edit-name"
                                    name="name"
                                    value={editFormData.name}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="edit-description">Description</label>
                                <input
                                    type="text"
                                    id="edit-description"
                                    name="description"
                                    value={editFormData.description}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="edit-perch">Perch</label>
                                <input
                                    type="number"
                                    id="edit-perch"
                                    name="perch"
                                    step="0.1"
                                    value={editFormData.perch}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="edit-price">Price</label>
                                <input
                                    type="number"
                                    id="edit-price"
                                    name="price"
                                    value={editFormData.price}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div className="full-width">
                                <label>Current Picture</label>
                                {editFormData.currentPicturePath ? (
                                    <img
                                        src={`http://localhost:5000/${editFormData.currentPicturePath.replace(/\\/g, '/')}`}
                                        alt="Current Model"
                                        className="current-picture"
                                        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/96x96/cccccc/000000?text=No+Image"; }}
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
                        </div>
                        <div className="form-buttons">
                            <button type="submit" className="update-btn">
                                Update Model
                            </button>
                            <button type="button" onClick={handleCancel} className="cancel-btn">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {showConfirmation && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirm Update</h3>
                        <p>Are you sure you want to update this house model? This action cannot be undone.</p>
                        <div className="modal-buttons">
                            <button onClick={handleUpdateSubmit} className="confirm-btn">
                                <CheckCircle size={20} /> <span>Yes, Update</span>
                            </button>
                            <button onClick={handleCancel} className="cancel-btn">
                                <XCircle size={20} /> <span>No, Cancel</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {houseModels.length === 0 ? (
                <p className="no-models">No house models found.</p>
            ) : (
                <div className="house-models-table-container">
                    <table className="house-models-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Picture</th>
                                <th>Description</th>
                                <th>Perch</th>
                                <th>Price (LKR)</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {houseModels.map((model) => (
                                <tr key={model.id}>
                                    <td>{model.id}</td>
                                    <td>{model.name}</td>
                                    <td>
                                        {model.picture ? (
                                            <img
                                                src={`http://localhost:5000/${model.picture.replace(/\\/g, '/')}`}
                                                alt={model.name}
                                                className="model-picture"
                                                onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/64x64/cccccc/000000?text=No+Image"; }}
                                            />
                                        ) : (
                                            <span className="no-image">No Image</span>
                                        )}
                                    </td>
                                    <td>{model.description}</td>
                                    <td>{model.perch}</td>
                                    <td>{model.price.toLocaleString()}</td>
                                    <td>
                                        <button
                                            onClick={() => handleEditClick(model)}
                                            className="edit-btn"
                                            disabled={editingModel !== null}
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default HrHouseModels;