// frontend/components/LandListView.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './LandListView.css'; // <--- NEW: Import the CSS file

const LandListView = () => {
    const [lands, setLands] = useState([]);
    const [loading, setLoading] = useState(true); // <--- NEW: Loading state
    const [error, setError] = useState('');     // <--- NEW: Error state

    useEffect(() => {
        const fetchLands = async () => {
            setLoading(true); // Start loading
            setError('');     // Clear previous errors
            try {
                const res = await axios.get('http://localhost:5000/api/lands');
                setLands(res.data);
            } catch (err) {
                console.error('Error fetching land listings:', err.response?.data?.message || err.message);
                setError(err.response?.data?.message || 'Failed to fetch land listings.');
            } finally {
                setLoading(false); // End loading
            }
        };
        fetchLands();
    }, []);

    if (loading) {
        return (
            <div className="land-list-view-container">
                <p className="land-loading-message">Loading available lands...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="land-list-view-container">
                <p className="land-error-message">Error: {error}</p>
            </div>
        );
    }

    return (
        <div className="land-list-view-container">
            <h2 className="land-list-view-title">Available Lands</h2>
            {lands.length === 0 ? (
                <p className="land-empty-state">No land listings found at the moment.</p>
            ) : (
                <div className="land-grid"> {/* Apply grid class */}
                    {lands.map(land => (
                        <div key={land.id} className="land-card"> {/* Apply card class */}
                            <img
                                src={`http://localhost:5000/${land.picture.replace(/\\/g, '/')}`}
                                alt={land.title}
                                className="land-card-image" /* Apply image class */
                                onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/280x200/cccccc/000000?text=No+Image"; }} /* Image fallback */
                            />
                            <div className="land-card-content">
                                <h4 className="land-card-title">{land.title}</h4>
                                <p className="land-card-description">{land.description}</p>
                                <p className="land-card-location">Location: {land.location}</p>
                                <p className="land-card-price-perches">{land.perches} perches | Rs. {land.price.toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LandListView;
