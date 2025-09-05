// civil3/frontend/src/components/PredictionMake.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import './PredictionMake.css'; // Import the CSS file


function PredictionMake() {
    const [perches, setPerches] = useState('');
    const [bedrooms, setBedrooms] = useState('');
    const [location, setLocation] = useState('');
    const [predictedPrice, setPredictedPrice] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate(); // Initialize useNavigate

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setPredictedPrice(null);
        setError('');

        const token = localStorage.getItem('token'); // Get the token from localStorage

        if (!token) {
            setError('You must be logged in to make a prediction.');
            setLoading(false);
            navigate('/login'); // Redirect to login page
            return;
        }

        try {
            // Make API call to your Node.js backend's prediction endpoint
            // UPDATED URL to reflect Node.js backend running on port 5000
            const response = await fetch('http://localhost:5000/api/house-predictions/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token, // Include the token in the request headers
                },
                body: JSON.stringify({ perches, bedrooms, location }),
            });

            const data = await response.json();

            if (response.ok) {
                setPredictedPrice(data.predicted_price);
            } else {
                setError(data.error || 'Failed to get prediction from backend.');
                if (response.status === 401) {
                    // Token might be invalid or expired
                    setError('Your session has expired. Please log in again.');
                    localStorage.removeItem('token');
                    localStorage.removeItem('userRole'); // Clear other user data if stored
                    localStorage.removeItem('userId');
                    navigate('/login');
                }
            }
        } catch (err) {
            console.error('Frontend fetch error:', err);
            setError('Network error or backend is unreachable. Check if Node.js backend is running on port 5000.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="prediction-make-container">
            <div className="prediction-make-content">
                <h1 className="prediction-make-title">House Price Predictor</h1>

                <form onSubmit={handleSubmit} className="prediction-make-form">
                    <div className="prediction-make-form-group">
                        <label htmlFor="perches">Perches:</label>
                        <input
                            type="number"
                            id="perches"
                            name="perches"
                            step="0.1"
                            min="1"
                            placeholder="e.g., 10.5"
                            required
                            value={perches}
                            onChange={(e) => setPerches(e.target.value)}
                            className="prediction-make-input"
                        />
                    </div>
                    <div className="prediction-make-form-group">
                        <label htmlFor="bedrooms">Bedrooms:</label>
                        <input
                            type="number"
                            id="bedrooms"
                            name="bedrooms"
                            min="1"
                            max="10"
                            placeholder="e.g., 3"
                            required
                            value={bedrooms}
                            onChange={(e) => setBedrooms(e.target.value)}
                            className="prediction-make-input"
                        />
                    </div>
                    <div className="prediction-make-form-group">
                        <label htmlFor="location" >Location:</label>
                        <select
                            id="location"
                            name="location"
                            required
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="prediction-make-select"
                        >
                            <option value="">Select a location</option>
                            <option value="Suburb">Suburb</option>
                            <option value="Rural">Rural</option>
                            <option value="Urban">Urban</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="prediction-make-button"
                    >
                        {loading ? 'Predicting...' : 'Predict Price'}
                    </button>
                </form>

                {loading && (
                    <div className="prediction-loading">
                        <p>Loading...</p>
                    </div>
                )}

                {error && (
                    <div className="prediction-error">
                        Error: {error}
                    </div>
                )}

                {predictedPrice !== null && (
                    <div className="prediction-success">
                        Predicted Price: LKR {predictedPrice.toLocaleString()}
                    </div>
                )}
            </div>
        </div>
    );
}

export default PredictionMake;
