import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HrLandListings.css'; // Import the dedicated CSS file

const HrLandListings = () => {
    const [landListings, setLandListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [editingListing, setEditingListing] = useState(null); // Stores the ID of the listing being edited
    const [editFormData, setEditFormData] = useState({ // Form data for editing
        title: '',
        description: '',
        location: '',
        price: '',
        perches: '',
        picture: null, // For new file upload
        currentPicturePath: '' // To display existing picture
    });

    const fetchLandListings = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:5000/api/lands');
            setLandListings(response.data);
        } catch (err) {
            console.error('Error fetching land listings:', err.response?.data?.message || err.message);
            setError(err.response?.data?.message || 'Failed to fetch land listings.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLandListings();
    }, []);

    const handleEditClick = (listing) => {
        setEditingListing(listing.id);
        setEditFormData({
            title: listing.title,
            description: listing.description,
            location: listing.location,
            price: listing.price,
            perches: listing.perches,
            picture: null, // Clear file input
            currentPicturePath: listing.picture // Store existing path
        });
        setMessage(''); // Clear any previous messages
    };

    const handleEditFormChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'picture') {
            setEditFormData({ ...editFormData, picture: files[0] });
        } else {
            setEditFormData({ ...editFormData, [name]: value });
        }
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const formData = new FormData();
        formData.append('title', editFormData.title);
        formData.append('description', editFormData.description);
        formData.append('location', editFormData.location);
        formData.append('price', editFormData.price);
        formData.append('perches', editFormData.perches);
        // Only append picture if a new one is selected
        if (editFormData.picture) {
            formData.append('picture', editFormData.picture);
        } else {
            // Send the current picture path if no new file is selected,
            // so the backend knows to keep the existing one.
            formData.append('picture', editFormData.currentPicturePath);
        }

        try {
            const response = await axios.put(`http://localhost:5000/api/land/${editingListing}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data', // Important for file uploads
                },
            });
            setMessage(response.data.message);
            setEditingListing(null); // Exit edit mode
            fetchLandListings(); // Refresh the list
        } catch (err) {
            console.error('Error updating land listing:', err.response?.data?.message || err.message);
            setMessage(err.response?.data?.message || 'Error updating land listing. Please try again.');
        }
    };

    const handleCancelEdit = () => {
        setEditingListing(null);
        setMessage('');
    };

    if (loading) {
        return (
            <div className="hr-land-listings-container flex items-center justify-center">
                <p className="text-gray-600 font-semibold">Loading land listings...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="hr-land-listings-container flex items-center justify-center">
                <div className="p-4 bg-red-100 text-red-700 rounded-lg text-center border border-red-300">
                    Error: {error}
                </div>
            </div>
        );
    }

    return (
        <div className="hr-land-listings-container">
            <div className="hr-land-listings-content">
                <h1 className="hr-land-listings-title">HR - Manage Land Listings</h1>

                {message && (
                    <p className={`hr-message ${message.includes('Error') ? 'error' : 'success'}`}>
                        {message}
                    </p>
                )}

                {editingListing && (
                    <div className="hr-edit-form">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Edit Land Listing (ID: {editingListing})</h3>
                        <form onSubmit={handleUpdateSubmit}>
                            <div className="hr-form-group">
                                <label htmlFor="edit-title">Title</label>
                                <input
                                    type="text"
                                    id="edit-title"
                                    name="title"
                                    value={editFormData.title}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div className="hr-form-group">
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
                            <div className="hr-form-group">
                                <label htmlFor="edit-location">Location</label>
                                <input
                                    type="text"
                                    id="edit-location"
                                    name="location"
                                    value={editFormData.location}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div className="hr-form-group">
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
                            <div className="hr-form-group">
                                <label htmlFor="edit-perches">Perches</label>
                                <input
                                    type="number"
                                    id="edit-perches"
                                    name="perches"
                                    step="0.1"
                                    value={editFormData.perches}
                                    onChange={handleEditFormChange}
                                    required
                                />
                            </div>
                            <div className="hr-form-group">
                                <label>Current Picture</label>
                                {editFormData.currentPicturePath ? (
                                    <img
                                        src={`http://localhost:5000/${editFormData.currentPicturePath.replace(/\\/g, '/')}`}
                                        alt="Current Land"
                                        className="w-24 h-24 object-cover rounded mb-2"
                                        onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/60x60/cccccc/000000?text=No+Image"; }}
                                    />
                                ) : (
                                    <p className="text-gray-500 text-sm">No current picture.</p>
                                )}
                                <label htmlFor="edit-picture" className="block text-gray-700 text-sm font-semibold mb-2">Change Picture (Optional)</label>
                                <input
                                    type="file"
                                    id="edit-picture"
                                    name="picture"
                                    accept="image/*"
                                    onChange={handleEditFormChange}
                                />
                            </div>
                            <div className="hr-form-buttons">
                                <button type="submit" className="hr-submit-button">Update Listing</button>
                                <button type="button" onClick={handleCancelEdit} className="hr-cancel-button">Cancel</button>
                            </div>
                        </form>
                    </div>
                )}

                {landListings.length === 0 ? (
                    <p className="hr-empty-state">No land listings found.</p>
                ) : (
                    <div className="hr-table-container">
                        <table className="hr-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Title</th>
                                    <th>Picture</th>
                                    <th>Description</th>
                                    <th>Location</th>
                                    <th>Price (LKR)</th>
                                    <th>Perches</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {landListings.map((listing) => (
                                    <tr key={listing.id}>
                                        <td>{listing.id}</td>
                                        <td>{listing.title}</td>
                                        <td>
                                            {listing.picture ? (
                                                <img
                                                    src={`http://localhost:5000/${listing.picture.replace(/\\/g, '/')}`}
                                                    alt={listing.title}
                                                    className="w-16 h-16 object-cover rounded"
                                                    onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/60x60/cccccc/000000?text=No+Image"; }}
                                                />
                                            ) : (
                                                <span className="text-gray-500">No Image</span>
                                            )}
                                        </td>
                                        <td>{listing.description}</td>
                                        <td>{listing.location}</td>
                                        <td>{listing.price.toLocaleString()}</td>
                                        <td>{listing.perches}</td>
                                        <td>
                                            <button
                                                onClick={() => handleEditClick(listing)}
                                                className="hr-action-button"
                                            >
                                                Edit
                                            </button>
                                            {/* Delete button can be added here if HR has delete permissions */}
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

export default HrLandListings;
