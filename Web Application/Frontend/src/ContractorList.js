// frontend/src/ContractorList.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ContractorList.css'; // Import the CSS file

const ContractorList = () => {
    const [contractors, setContractors] = useState([]);
    const [loading, setLoading] = useState(true); // Loading state
    const [error, setError] = useState('');     // Error state

    // Fetch all contractors on component mount
    useEffect(() => {
        const fetchContractors = async () => {
            setLoading(true); // Start loading
            setError('');     // Clear previous errors
            try {
                const response = await axios.get('http://localhost:5000/api/contractors'); // Fetch from backend API
                setContractors(response.data);
            } catch (err) {
                console.error('Error fetching contractors:', err.response?.data?.message || err.message);
                setError(err.response?.data?.message || 'Error fetching contractors. Please try again.');
            } finally {
                setLoading(false); // End loading
            }
        };
        fetchContractors();
    }, []);

    if (loading) {
        return (
            <div className="contractor-list-container">
                <p className="contractor-list-loading">Loading contractors...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="contractor-list-container">
                <p className="contractor-list-message">{error}</p>
            </div>
        );
    }

    return (
        <div className="contractor-list-container">
            <h2 className="contractor-list-title">All Contractors</h2>
            {contractors.length === 0 ? (
                <p className="contractor-list-empty-state">No contractors found.</p>
            ) : (
                <div className="contractor-cards-grid"> {/* NEW: Use grid container */}
                    {contractors.map((contractor) => (
                        <div key={contractor.id} className="contractor-card"> {/* NEW: Individual card */}
                            {/* Display the contractor's picture */}
                            {contractor.picture ? (
                                <img
                                    src={`http://localhost:5000/${contractor.picture.replace(/\\/g, '/')}`}
                                    alt={`Picture of ${contractor.name}`} // <--- FIXED: More descriptive alt text
                                    className="contractor-card-image"
                                    onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/280x200/cccccc/000000?text=No+Image+Available"; }} /* Image fallback */
                                />
                            ) : (
                                <img
                                    src="https://placehold.co/280x200/cccccc/000000?text=No+Image+Available"
                                    alt="No image available for this contractor" // <--- FIXED: More descriptive alt text
                                    className="contractor-card-image"
                                />
                            )}
                            <div className="contractor-card-content">
                                <h3 className="contractor-card-name">{contractor.name}</h3>
                                <p className="contractor-card-specialty">{contractor.specialty}</p>
                                <p className="contractor-card-description">{contractor.description}</p>
                                <div className="contractor-card-contact-info">
                                    <p>Contact: {contractor.contact_number}</p>
                                    <p>Email: {contractor.email}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ContractorList;
