import React, { useState } from 'react';
import axios from 'axios';
import './MaterialValuesForm.css';

const AddMaterialValues = () => {
  const [houseType, setHouseType] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [perches, setPerches] = useState('');
  const [cementQuantity, setCementQuantity] = useState('');
  const [sandQuantity, setSandQuantity] = useState('');
  const [steelQuantity, setSteelQuantity] = useState('');
  const [cementPrice, setCementPrice] = useState('');
  const [sandPrice, setSandPrice] = useState('');
  const [steelPrice, setSteelPrice] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const materialData = {
      house_type: houseType,
      bedrooms: bedrooms,
      perches: perches,
      cement_quantity: cementQuantity,
      sand_quantity: sandQuantity,
      steel_quantity: steelQuantity,
      cement_price: cementPrice,
      sand_price: sandPrice,
      steel_price: steelPrice,
      total_price: totalPrice,
    };

    // Send the data to the backend
    axios
      .post('http://localhost:5000/api/material-values', materialData)
      .then((response) => {
        setSuccessMessage(response.data.message);
        setErrorMessage('');
        // Reset form fields after successful submission
        setHouseType('');
        setBedrooms('');
        setPerches('');
        setCementQuantity('');
        setSandQuantity('');
        setSteelQuantity('');
        setCementPrice('');
        setSandPrice('');
        setSteelPrice('');
        setTotalPrice('');
      })
      .catch((error) => {
        setErrorMessage(error.response ? error.response.data.message : 'Error submitting data');
        setSuccessMessage('');
      });
  };

  return (
     <div className="add-material-container">
        <div className="add-material-content">
            <h2 className="add-material-title">Add Material Values</h2>

            {/* Display success or error message */}
            {successMessage && <div className="add-material-message success">{successMessage}</div>}
            {errorMessage && <div className="add-material-message error">{errorMessage}</div>}

            <form onSubmit={handleSubmit} className="add-material-form">
                <div className="add-material-form-group">
                    <label>House Type</label>
                    <input
                        type="text"
                        name="houseType"
                        value={houseType}
                        onChange={(e) => setHouseType(e.target.value)}
                        className="add-material-input"
                        required
                        placeholder="Enter house type"
                    />
                </div>

                <div className="add-material-form-group">
                    <label>Bedrooms</label>
                    <input
                        type="number"
                        name="bedrooms"
                        value={bedrooms}
                        onChange={(e) => setBedrooms(e.target.value)}
                        className="add-material-input"
                        required
                        placeholder="Number of bedrooms"
                    />
                </div>

                <div className="add-material-form-group">
                    <label>Perches</label>
                    <input
                        type="number"
                        name="perches"
                        value={perches}
                        onChange={(e) => setPerches(e.target.value)}
                        className="add-material-input"
                        required
                        placeholder="Square perches"
                    />
                </div>

                <div className="add-material-form-group">
                    <label>Cement Quantity</label>
                    <input
                        type="number"
                        name="cementQuantity"
                        value={cementQuantity}
                        onChange={(e) => setCementQuantity(e.target.value)}
                        className="add-material-input"
                        required
                        placeholder="Cement quantity"
                    />
                </div>

                <div className="add-material-form-group">
                    <label>Sand Quantity</label>
                    <input
                        type="number"
                        name="sandQuantity"
                        value={sandQuantity}
                        onChange={(e) => setSandQuantity(e.target.value)}
                        className="add-material-input"
                        required
                        placeholder="Sand quantity"
                    />
                </div>

                <div className="add-material-form-group">
                    <label>Steel Quantity</label>
                    <input
                        type="number"
                        name="steelQuantity"
                        value={steelQuantity}
                        onChange={(e) => setSteelQuantity(e.target.value)}
                        className="add-material-input"
                        required
                        placeholder="Steel quantity"
                    />
                </div>

                <div className="add-material-section">
                    <h3 className="add-material-section-title">Price Information</h3>
                    
                    <div className="add-material-form-group">
                        <label>Cement Price</label>
                        <input
                            type="number"
                            name="cementPrice"
                            value={cementPrice}
                            onChange={(e) => setCementPrice(e.target.value)}
                            className="add-material-input"
                            required
                            placeholder="Cement price"
                        />
                    </div>

                    <div className="add-material-form-group">
                        <label>Sand Price</label>
                        <input
                            type="number"
                            name="sandPrice"
                            value={sandPrice}
                            onChange={(e) => setSandPrice(e.target.value)}
                            className="add-material-input"
                            required
                            placeholder="Sand price"
                        />
                    </div>

                    <div className="add-material-form-group">
                        <label>Steel Price</label>
                        <input
                            type="number"
                            name="steelPrice"
                            value={steelPrice}
                            onChange={(e) => setSteelPrice(e.target.value)}
                            className="add-material-input"
                            required
                            placeholder="Steel price"
                        />
                    </div>

                    <div className="add-material-form-group">
                        <label>Total Price</label>
                        <input
                            type="number"
                            name="totalPrice"
                            value={totalPrice}
                            onChange={(e) => setTotalPrice(e.target.value)}
                            className="add-material-input"
                            required
                            placeholder="Total price"
                        />
                    </div>
                </div>

                <button type="submit" className="add-material-button">Add Material Values</button>
            </form>
        </div>
    </div>
  );
};

export default AddMaterialValues;
