import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MaterialEstimationForm.css'; // <--- NEW: Import the CSS file

const MaterialEstimationForm = () => {
    const [houseTypes, setHouseTypes] = useState([]);
    const [formData, setFormData] = useState({
        house_type: '',
        bedrooms: '',
        perches: '',
    });
    const [generatedReport, setGeneratedReport] = useState(null);
    const [loadingHouseTypes, setLoadingHouseTypes] = useState(true); // NEW: For initial fetch
    const [loadingEstimation, setLoadingEstimation] = useState(false); // NEW: For form submission
    const [fetchError, setFetchError] = useState(''); // NEW: Error for initial fetch
    const [estimationError, setEstimationError] = useState(''); // NEW: Error for form submission

    // Fetch house types from the backend
    useEffect(() => {
        const fetchTypes = async () => {
            setLoadingHouseTypes(true);
            setFetchError('');
            try {
                const response = await axios.get('http://localhost:5000/api/house-types'); // Ensure this matches your API route
                setHouseTypes(response.data);
            } catch (error) {
                console.error('Error fetching house types:', error.response?.data?.message || error.message);
                setFetchError(error.response?.data?.message || 'Failed to fetch house types. Please try again.');
            } finally {
                setLoadingHouseTypes(false);
            }
        };
        fetchTypes();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadingEstimation(true);
        setEstimationError('');
        setGeneratedReport(null); // Clear previous report

        try {
            const response = await axios.post('http://localhost:5000/api/material-estimation', formData);
            setGeneratedReport(response.data.report); // Store the generated report
        } catch (error) {
            console.error('Error generating material estimation:', error.response?.data?.message || error.message);
            setEstimationError(error.response?.data?.message || 'Error generating material estimation. Please check your inputs.');
        } finally {
            setLoadingEstimation(false);
        }
    };

    // Handle report download
    const handleDownload = () => {
        if (!generatedReport) {
            setEstimationError('No report to download.');
            return;
        }

        try {
            const reportData = new Blob([JSON.stringify(generatedReport, null, 2)], { type: 'application/json' }); // Prettify JSON
            const url = URL.createObjectURL(reportData);
            const link = document.createElement('a');
            link.href = url;
            link.download = `material_estimation_report_${formData.house_type}.json`; // More descriptive filename
            document.body.appendChild(link); // Append to body to make it clickable in all browsers
            link.click();
            document.body.removeChild(link); // Clean up
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error('Error downloading report:', e);
            setEstimationError('Failed to generate download link.');
        }
    };

    if (loadingHouseTypes) {
        return (
            <div className="estimation-container">
                <p className="estimation-status-message success">Loading house types...</p>
            </div>
        );
    }

    if (fetchError) {
        return (
            <div className="estimation-container">
                <p className="estimation-status-message error">Error: {fetchError}</p>
            </div>
        );
    }

    return (
        <div className="estimation-container">
            <div className="estimation-content-box">
                <h2 className="estimation-title">Material Estimation Form</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="estimation-form-group">
                        <label htmlFor="house_type">House Type</label>
                        <select
                            name="house_type"
                            id="house_type"
                            value={formData.house_type}
                            onChange={handleChange}
                            className="estimation-select"
                            required
                        >
                            <option value="">Select House Type</option>
                            {houseTypes.map((type, index) => (
                                <option key={index} value={type.house_type}>
                                    {type.house_type}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="estimation-form-group">
                        <label htmlFor="bedrooms">Number of Bedrooms</label>
                        <input
                            type="number"
                            name="bedrooms"
                            id="bedrooms"
                            value={formData.bedrooms}
                            onChange={handleChange}
                            className="estimation-input"
                            required
                            min="1" // Ensure at least 1 bedroom
                        />
                    </div>

                    <div className="estimation-form-group">
                        <label htmlFor="perches">Perches</label>
                        <input
                            type="number"
                            name="perches"
                            id="perches"
                            value={formData.perches}
                            onChange={handleChange}
                            className="estimation-input"
                            required
                            min="1" // Ensure at least 1 perch
                        />
                    </div>

                    <button type="submit" className="estimation-button" disabled={loadingEstimation}>
                        {loadingEstimation ? 'Generating...' : 'Generate Estimation'}
                    </button>
                </form>

                {estimationError && (
                    <p className="estimation-status-message error">
                        {estimationError}
                    </p>
                )}

                {generatedReport && (
                    <div className="estimation-report-container">
                        <h3 className="estimation-report-title">Material Estimation Report</h3>
                        <p className="estimation-report-item"><strong>House Type:</strong> {generatedReport.house_type}</p>
                        <p className="estimation-report-item"><strong>Bedrooms:</strong> {generatedReport.bedrooms}</p>
                        <p className="estimation-report-item"><strong>Perches:</strong> {generatedReport.perches}</p>
                        <p className="estimation-report-item"><strong>Cement Quantity:</strong> {generatedReport.cement_quantity} bags</p>
                        <p className="estimation-report-item"><strong>Sand Quantity:</strong> {generatedReport.sand_quantity} cubic meters</p>
                        <p className="estimation-report-item"><strong>Steel Quantity:</strong> {generatedReport.steel_quantity} kilograms</p>
                        <p className="estimation-report-item"><strong>Total Price:</strong> LKR{generatedReport.total_price.toLocaleString()}</p> {/* Format price */}
                        <button onClick={handleDownload} className="estimation-download-button">Download Report</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MaterialEstimationForm;
