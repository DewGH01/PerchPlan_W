import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaTrash, FaEdit, FaHome, FaBed, FaRuler, 
  FaCubes, FaWater, FaBolt, FaDollarSign, 
  FaCalculator, FaExclamationTriangle, FaCheckCircle,
  FaTimesCircle, FaSave
} from 'react-icons/fa';
import './AdminMaterialEstimation.css';

const AdminMaterialEstimation = () => {
    const [materialEstimates, setMaterialEstimates] = useState([]);
    const [updateData, setUpdateData] = useState(null);
    const [message, setMessage] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);
    const [itemToDeleteId, setItemToDeleteId] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [loading, setLoading] = useState(true);

    // Fetch all material estimations for the admin
    useEffect(() => {
        fetchMaterialEstimations();
    }, []);

    const fetchMaterialEstimations = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/material-estimations');
            setMaterialEstimates(response.data);
        } catch (error) {
            console.error('Error fetching material estimations:', error);
            setMessage('Error fetching material estimations');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = (id) => {
        const estimation = materialEstimates.find((est) => est.id === id);
        setUpdateData(estimation);
        setValidationErrors({});
    };

    const validateForm = () => {
        const errors = {};
        if (!updateData.house_type) errors.house_type = "House Type is required.";
        if (!updateData.bedrooms) errors.bedrooms = "Bedrooms are required.";
        if (!updateData.perches) errors.perches = "Perches are required.";
        if (!updateData.cement_quantity) errors.cement_quantity = "Cement quantity is required.";
        if (!updateData.sand_quantity) errors.sand_quantity = "Sand quantity is required.";
        if (!updateData.steel_quantity) errors.steel_quantity = "Steel quantity is required.";
        if (!updateData.cement_price) errors.cement_price = "Cement price is required.";
        if (!updateData.sand_price) errors.sand_price = "Sand price is required.";
        if (!updateData.steel_price) errors.steel_price = "Steel price is required.";

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmitUpdate = (e) => {
        e.preventDefault();
        if (validateForm()) {
            setShowUpdateConfirm(true);
        }
    };

    const confirmUpdate = async () => {
        setShowUpdateConfirm(false);
        setMessage('');
        try {
            const response = await axios.put(`http://localhost:5000/api/material-estimation/${updateData.id}`, updateData);
            setMessage(response.data.message);
            setMaterialEstimates(prev => prev.map(est => est.id === updateData.id ? updateData : est));
            setUpdateData(null);
        } catch (error) {
            setMessage('Error updating material estimation');
            console.error('Error updating estimation:', error);
        }
    };

    const cancelUpdate = () => {
        setShowUpdateConfirm(false);
    };

    const handleDeleteConfirmation = (id) => {
        setItemToDeleteId(id);
        setShowDeleteConfirm(true);
    };

    const confirmDeletion = async () => {
        setShowDeleteConfirm(false);
        setMessage('');
        try {
            const response = await axios.delete(`http://localhost:5000/api/material-estimation/${itemToDeleteId}`);
            setMessage(response.data.message);
            setMaterialEstimates(prev => prev.filter((item) => item.id !== itemToDeleteId));
            setItemToDeleteId(null);
        } catch (error) {
            setMessage('Error deleting material estimation');
            console.error('Error deleting estimation:', error);
        }
    };

    const cancelDeletion = () => {
        setShowDeleteConfirm(false);
        setItemToDeleteId(null);
    };

    const handleCancelUpdate = () => {
        setUpdateData(null);
        setValidationErrors({});
    };

    if (loading) {
        return (
            <div className="admin-material-container">
                <div className="admin-material-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading material estimations...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-material-container">
            <div className="admin-material-box">
                <div className="admin-material-header">
                    <h1 className="admin-material-title">
                        <FaCalculator className="title-icon" />
                        Material Estimation Management
                    </h1>
                    <p className="admin-material-subtitle">View and manage all material estimations</p>
                </div>

                {message && (
                    <div className={`admin-material-message ${message.includes('Error') ? 'error' : 'success'}`}>
                        {message.includes('Error') ? <FaExclamationTriangle /> : <FaCheckCircle />}
                        {message}
                    </div>
                )}

                <div className="material-table-container">
                    <h2 className="section-title">
                        <FaHome className="section-icon" />
                        Material Estimations
                    </h2>
                    
                    {materialEstimates.length === 0 ? (
                        <div className="no-estimations">
                            <FaCalculator className="no-estimations-icon" />
                            <p>No material estimations found.</p>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="material-table">
                                <thead>
                                    <tr>
                                        <th><FaHome /> House Type</th>
                                        <th><FaBed /> Bedrooms</th>
                                        <th><FaRuler /> Perches</th>
                                        <th><FaDollarSign /> Total Price</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {materialEstimates.map((est) => (
                                        <tr key={est.id}>
                                            <td>{est.house_type}</td>
                                            <td>{est.bedrooms}</td>
                                            <td>{est.perches}</td>
                                            <td className="price-cell">LKR{est.total_price}</td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        onClick={() => handleUpdate(est.id)}
                                                        className="edit-button"
                                                        title="Edit Estimation"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteConfirmation(est.id)}
                                                        className="delete-button"
                                                        title="Delete Estimation"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {updateData && (
                    <div className="update-form-container">
                        <h2 className="section-title">
                            <FaEdit className="section-icon" />
                            Update Material Estimation
                        </h2>
                        <form onSubmit={handleSubmitUpdate} className="update-form">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">
                                        <FaHome className="input-icon" />
                                        House Type
                                    </label>
                                    <input
                                        type="text"
                                        name="house_type"
                                        value={updateData.house_type}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.house_type ? 'error' : ''}`}
                                    />
                                    {validationErrors.house_type && (
                                        <span className="validation-error">{validationErrors.house_type}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaBed className="input-icon" />
                                        Bedrooms
                                    </label>
                                    <input
                                        type="number"
                                        name="bedrooms"
                                        value={updateData.bedrooms}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.bedrooms ? 'error' : ''}`}
                                    />
                                    {validationErrors.bedrooms && (
                                        <span className="validation-error">{validationErrors.bedrooms}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaRuler className="input-icon" />
                                        Perches
                                    </label>
                                    <input
                                        type="number"
                                        name="perches"
                                        value={updateData.perches}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.perches ? 'error' : ''}`}
                                    />
                                    {validationErrors.perches && (
                                        <span className="validation-error">{validationErrors.perches}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaCubes className="input-icon" />
                                        Cement Quantity
                                    </label>
                                    <input
                                        type="number"
                                        name="cement_quantity"
                                        value={updateData.cement_quantity}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.cement_quantity ? 'error' : ''}`}
                                    />
                                    {validationErrors.cement_quantity && (
                                        <span className="validation-error">{validationErrors.cement_quantity}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaWater className="input-icon" />
                                        Sand Quantity
                                    </label>
                                    <input
                                        type="number"
                                        name="sand_quantity"
                                        value={updateData.sand_quantity}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.sand_quantity ? 'error' : ''}`}
                                    />
                                    {validationErrors.sand_quantity && (
                                        <span className="validation-error">{validationErrors.sand_quantity}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaBolt className="input-icon" />
                                        Steel Quantity
                                    </label>
                                    <input
                                        type="number"
                                        name="steel_quantity"
                                        value={updateData.steel_quantity}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.steel_quantity ? 'error' : ''}`}
                                    />
                                    {validationErrors.steel_quantity && (
                                        <span className="validation-error">{validationErrors.steel_quantity}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaDollarSign className="input-icon" />
                                        Cement Price
                                    </label>
                                    <input
                                        type="number"
                                        name="cement_price"
                                        value={updateData.cement_price}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.cement_price ? 'error' : ''}`}
                                    />
                                    {validationErrors.cement_price && (
                                        <span className="validation-error">{validationErrors.cement_price}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaDollarSign className="input-icon" />
                                        Sand Price
                                    </label>
                                    <input
                                        type="number"
                                        name="sand_price"
                                        value={updateData.sand_price}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.sand_price ? 'error' : ''}`}
                                    />
                                    {validationErrors.sand_price && (
                                        <span className="validation-error">{validationErrors.sand_price}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        <FaDollarSign className="input-icon" />
                                        Steel Price
                                    </label>
                                    <input
                                        type="number"
                                        name="steel_price"
                                        value={updateData.steel_price}
                                        onChange={(e) => setUpdateData({ ...updateData, [e.target.name]: e.target.value })}
                                        className={`form-input ${validationErrors.steel_price ? 'error' : ''}`}
                                    />
                                    {validationErrors.steel_price && (
                                        <span className="validation-error">{validationErrors.steel_price}</span>
                                    )}
                                </div>
                            </div>

                            <div className="form-buttons">
                                <button type="submit" className="submit-button">
                                    <FaSave className="button-icon" />
                                    Update Estimation
                                </button>
                                <button type="button" onClick={handleCancelUpdate} className="cancel-button">
                                    <FaTimesCircle className="button-icon" />
                                    Cancel
                                </button>
                            </div>
                        </form>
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
                        <p className="modal-text">Are you sure you want to delete this material estimation? This action cannot be undone.</p>
                        <div className="modal-buttons">
                            <button onClick={confirmDeletion} className="modal-btn confirm-btn">
                                Yes, Delete
                            </button>
                            <button onClick={cancelDeletion} className="modal-btn cancel-btn">
                                No, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Update Confirmation Modal */}
            {showUpdateConfirm && (
                <div className="modal-overlay">
                    <div className="confirmation-modal">
                        <div className="modal-icon info">
                            <FaExclamationTriangle />
                        </div>
                        <h3 className="modal-title">Confirm Update</h3>
                        <p className="modal-text">Are you sure you want to update this material estimation?</p>
                        <div className="modal-details">
                            <p><strong>House Type:</strong> {updateData.house_type}</p>
                            <p><strong>Bedrooms:</strong> {updateData.bedrooms}</p>
                            <p><strong>Perches:</strong> {updateData.perches}</p>
                        </div>
                        <div className="modal-buttons">
                            <button onClick={confirmUpdate} className="modal-btn confirm-btn">
                                Yes, Update
                            </button>
                            <button onClick={cancelUpdate} className="modal-btn cancel-btn">
                                No, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMaterialEstimation;