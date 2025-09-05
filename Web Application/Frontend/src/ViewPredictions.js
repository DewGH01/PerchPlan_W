// civil3/frontend/src/components/ViewPredictions.js
import React, { useState, useEffect } from 'react';
import './ViewPredictions.css';


function ViewPredictions() {
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPredictions = async () => {
            try {
                // Fetch from your Node.js backend's /view endpoint
                // No token is sent here, so it will fetch ALL predictions as per your current backend /view route
                const response = await fetch('http://localhost:5000/api/house-predictions/view');
                const data = await response.json();

                if (response.ok) {
                    setPredictions(data);
                } else {
                    setError(data.error || 'Failed to fetch predictions.');
                }
            } catch (err) {
                console.error('Error fetching predictions:', err);
                setError('Network error or backend is unreachable. Check if Node.js backend is running.');
            } finally {
                setLoading(false);
            }
        };

        fetchPredictions();
    }, []); // Empty dependency array means this runs once on component mount

    if (loading) {
        return (
            <div className="view-predictions-loading">
                <p>Loading predictions...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="view-predictions-error">
                Error: {error}
            </div>
        );
    }

    return (
        <div className="view-predictions-container">
            <div className="view-predictions-content">
                <h1 className="view-predictions-title">Saved House Predictions</h1>

                {predictions.length === 0 ? (
                    <p className="view-predictions-empty-message">No predictions saved yet.</p>
                ) : (
                    <div className="view-predictions-table-container">
                        <table className="view-predictions-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>User ID</th> {/* Added User ID header */}
                                    <th>Perches</th>
                                    <th>Bedrooms</th>
                                    <th>Location</th>
                                    <th>Predicted Price (LKR)</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {predictions.map((prediction) => (
                                    <tr key={prediction.id} >
                                        <td>{prediction.id}</td>
                                        <td>{prediction.user_id}</td> {/* Display User ID */}
                                        <td>{prediction.perches}</td>
                                        <td>{prediction.bedrooms}</td>
                                        <td>{prediction.location}</td>
                                        <td>{prediction.predicted_price.toLocaleString()}</td>
                                        <td>
                                            {new Date(prediction.prediction_date).toLocaleString()}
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
}

export default ViewPredictions;
