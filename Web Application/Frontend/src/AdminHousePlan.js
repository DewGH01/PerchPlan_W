import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminHousePlan.css';

const API_BASE_URL = 'http://localhost:5000/api/house-plans';

const AdminHousePlan = () => {
    const [housePlans, setHousePlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [currentPlan, setCurrentPlan] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const [form, setForm] = useState({
        name: '', description: '', plan_image_url: '',
        num_bedrooms: '', num_bathrooms: '', num_kitchens: '', num_floors: '', perches: '',
        living_room: false, dining_room: false, entry: false, garage: false, laundry_room: false,
        options: []
    });

    const houseOptions = ['walk in', 'balcony', 'closet'];

    useEffect(() => {
        fetchHousePlans();
    }, []);

    const fetchHousePlans = async () => {
        setLoading(true);
        setMessage('');
        try {
            const response = await axios.get(API_BASE_URL);
            setHousePlans(response.data);
            setMessage('House plans loaded successfully.');
        } catch (error) {
            console.error('Error fetching house plans:', error);
            setMessage('Failed to load house plans. Ensure backend is running and DB is connected.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prevForm => ({
            ...prevForm,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleOptionChange = (e) => {
        const { value, checked } = e.target;
        setForm(prevForm => {
            const newOptions = checked
                ? [...prevForm.options, value]
                : prevForm.options.filter(option => option !== value);
            return { ...prevForm, options: newOptions };
        });
    };

    const resetForm = () => {
        setForm({
            name: '', description: '', plan_image_url: '',
            num_bedrooms: '', num_bathrooms: '', num_kitchens: '', num_floors: '', perches: '',
            living_room: false, dining_room: false, entry: false, garage: false, laundry_room: false,
            options: []
        });
        setSelectedFile(null);
        setCurrentPlan(null);
        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const formData = new FormData();
        for (const key in form) {
            if (key === 'options') {
                formData.append(key, form[key].join(','));
            } else if (typeof form[key] === 'boolean') {
                formData.append(key, form[key] ? 'true' : 'false');
            } else {
                formData.append(key, form[key]);
            }
        }

        if (selectedFile) {
            formData.append('plan_image', selectedFile);
        } else if (currentPlan && currentPlan.plan_image_url) {
            formData.append('existing_image_url', currentPlan.plan_image_url);
        }

        try {
            if (currentPlan) {
                await axios.put(`${API_BASE_URL}/${currentPlan.id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                setMessage('House plan updated successfully!');
            } else {
                await axios.post(API_BASE_URL, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                setMessage('House plan added successfully!');
            }
            resetForm();
            fetchHousePlans();
        } catch (error) {
            console.error('Error submitting house plan:', error);
            setMessage(`Failed to submit house plan: ${error.response?.data?.message || error.message}.`);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (plan) => {
        setCurrentPlan(plan);
        setForm({
            name: plan.name,
            description: plan.description,
            plan_image_url: plan.plan_image_url,
            num_bedrooms: plan.num_bedrooms || '',
            num_bathrooms: plan.num_bathrooms || '',
            num_kitchens: plan.num_kitchens || '',
            num_floors: plan.num_floors || '',
            perches: plan.perches || '',
            living_room: plan.living_room || false,
            dining_room: plan.dining_room || false,
            entry: plan.entry || false,
            garage: plan.garage || false,
            laundry_room: plan.laundry_room || false,
            options: plan.options || []
        });
        setSelectedFile(null);
        setMessage('');
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this house plan? This action cannot be undone.')) {
            setLoading(true);
            setMessage('');
            try {
                await axios.delete(`${API_BASE_URL}/${id}`);
                setMessage('House plan deleted successfully!');
                fetchHousePlans();
                if (currentPlan && currentPlan.id === id) {
                    resetForm();
                }
            } catch (error) {
                console.error('Error deleting house plan:', error);
                setMessage(`Failed to delete house plan: ${error.response?.data?.message || error.message}.`);
            } finally {
                setLoading(false);
            }
        }
    };

    if (loading && housePlans.length === 0 && !currentPlan) {
        return (
            <div className="admin-house-plan-loading">
                <p>Loading admin panel...</p>
            </div>
        );
    }

    return (
        <div className="admin-house-plan-container">
            <div className="admin-house-plan-content">
                <h1 className="admin-house-plan-title">🛠️ Admin House Plan Management</h1>

                {message && (
                    <p className={`admin-house-plan-message ${message.includes('Failed') ? 'error' : 'success'}`}>
                        {message}
                    </p>
                )}

                <div className="admin-house-plan-form-section">
                    <h2 className="admin-house-plan-subtitle">
                        {currentPlan ? 'Edit House Plan' : 'Add New House Plan'}
                    </h2>
                    <form onSubmit={handleSubmit} className="admin-house-plan-form">
                        <div className="admin-house-plan-form-grid">
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="name" className="admin-house-plan-label">Name <span className="required">*</span></label>
                                <input type="text" id="name" name="name" value={form.name} onChange={handleChange} required className="admin-house-plan-input" disabled={loading} />
                            </div>
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="plan_image" className="admin-house-plan-label">Plan Image {currentPlan ? '(Optional: Change Image)' : <span className="required">*</span>}</label>
                                <input type="file" id="plan_image" name="plan_image" onChange={handleFileChange} accept="image/*" className="admin-house-plan-file-input" disabled={loading} required={!currentPlan || (!currentPlan.plan_image_url && !selectedFile)} />
                                {(currentPlan && currentPlan.plan_image_url && !selectedFile) && (
                                    <img src={`http://localhost:5000${currentPlan.plan_image_url}`} alt="Current Plan" className="admin-house-plan-image-preview" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/100x100/FF0000/FFFFFF?text=Error'; }} />
                                )}
                                {selectedFile && (
                                    <img src={URL.createObjectURL(selectedFile)} alt="New Plan Preview" className="admin-house-plan-image-preview" />
                                )}
                            </div>
                        </div>

                        <div className="admin-house-plan-form-group">
                            <label htmlFor="description" className="admin-house-plan-label">Description</label>
                            <textarea id="description" name="description" value={form.description} onChange={handleChange} rows="3" className="admin-house-plan-textarea" disabled={loading}></textarea>
                        </div>

                        <div className="admin-house-plan-form-grid">
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="num_bedrooms" className="admin-house-plan-label">Bedrooms</label>
                                <input type="number" id="num_bedrooms" name="num_bedrooms" value={form.num_bedrooms} onChange={handleChange} className="admin-house-plan-input" disabled={loading} />
                            </div>
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="num_bathrooms" className="admin-house-plan-label">Bathrooms</label>
                                <input type="number" id="num_bathrooms" name="num_bathrooms" value={form.num_bathrooms} onChange={handleChange} className="admin-house-plan-input" disabled={loading} />
                            </div>
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="num_kitchens" className="admin-house-plan-label">Kitchens</label>
                                <input type="number" id="num_kitchens" name="num_kitchens" value={form.num_kitchens} onChange={handleChange} className="admin-house-plan-input" disabled={loading} />
                            </div>
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="num_floors" className="admin-house-plan-label">Floors</label>
                                <input type="number" id="num_floors" name="num_floors" value={form.num_floors} onChange={handleChange} className="admin-house-plan-input" disabled={loading} />
                            </div>
                            <div className="admin-house-plan-form-group">
                                <label htmlFor="perches" className="admin-house-plan-label">Perches</label>
                                <input type="number" step="0.01" id="perches" name="perches" value={form.perches} onChange={handleChange} className="admin-house-plan-input" disabled={loading} />
                            </div>
                        </div>

                        <h3 className="admin-house-plan-section-title">Include Specific Rooms/Features:</h3>
                        <div className="admin-house-plan-checkbox-grid">
                            {['living_room', 'dining_room', 'entry', 'garage', 'laundry_room'].map(feature => (
                                <div key={feature} className="admin-house-plan-checkbox-group">
                                    <input type="checkbox" id={feature} name={feature} checked={form[feature]} onChange={handleChange} className="admin-house-plan-checkbox" disabled={loading} />
                                    <label htmlFor={feature} className="admin-house-plan-checkbox-label">{feature.replace('_', ' ')}</label>
                                </div>
                            ))}
                        </div>

                        <h3 className="admin-house-plan-section-title">Additional Options:</h3>
                        <div className="admin-house-plan-checkbox-grid">
                            {houseOptions.map(option => (
                                <div key={option} className="admin-house-plan-checkbox-group">
                                    <input type="checkbox" id={option} name="options" value={option} checked={form.options.includes(option)} onChange={handleOptionChange} className="admin-house-plan-checkbox" disabled={loading} />
                                    <label htmlFor={option} className="admin-house-plan-checkbox-label">{option}</label>
                                </div>
                            ))}
                        </div>

                        <div className="admin-house-plan-button-group">
                            <button type="submit" className="admin-house-plan-submit-btn" disabled={loading}>
                                {loading ? (currentPlan ? 'Updating...' : 'Adding...') : (currentPlan ? 'Update Plan' : 'Add Plan')}
                            </button>
                            {currentPlan && (
                                <button type="button" onClick={resetForm} className="admin-house-plan-cancel-btn" disabled={loading}>
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <h2 className="admin-house-plan-subtitle">All House Plans</h2>
                {housePlans.length === 0 && !loading ? (
                    <p className="admin-house-plan-empty">No house plans available. Add one above!</p>
                ) : (
                    <div className="admin-house-plan-grid">
                        {housePlans.map((plan) => (
                            <div key={plan.id} className="admin-house-plan-card">
                                <img
                                    src={`http://localhost:5000${plan.plan_image_url}`}
                                    alt={plan.name}
                                    className="admin-house-plan-card-image"
                                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x200/FF0000/FFFFFF?text=Image+Not+Available'; }}
                                />
                                <div className="admin-house-plan-card-content">
                                    <h3 className="admin-house-plan-card-title">{plan.name}</h3>
                                    <p className="admin-house-plan-card-description">{plan.description}</p>
                                    <div className="admin-house-plan-card-details">
                                        <p><span className="detail-label">Beds:</span> {plan.num_bedrooms || 'N/A'} | <span className="detail-label">Baths:</span> {plan.num_bathrooms || 'N/A'} | <span className="detail-label">Kitchens:</span> {plan.num_kitchens || 'N/A'}</p>
                                        <p><span className="detail-label">Floors:</span> {plan.num_floors || 'N/A'} | <span className="detail-label">Perches:</span> {plan.perches || 'N/A'}</p>
                                        <p><span className="detail-label">Rooms:</span> {['Living', 'Dining', 'Entry', 'Garage', 'Laundry'].filter(f => plan[f.toLowerCase() + '_room']).join(', ') || 'None'}</p>
                                        <p><span className="detail-label">Options:</span> {plan.options && plan.options.length > 0 ? plan.options.join(', ') : 'None'}</p>
                                    </div>
                                    <div className="admin-house-plan-card-actions">
                                        <button onClick={() => handleEditClick(plan)} className="admin-house-plan-edit-btn" disabled={loading}>
                                            Edit
                                        </button>
                                        <button onClick={() => handleDelete(plan.id)} className="admin-house-plan-delete-btn" disabled={loading}>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminHousePlan;