// frontend/components/HouseModelsView.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HouseModelsView.css';

const HouseModelsView = () => {
  const [houseModels, setHouseModels] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Fetch all house models
    const fetchHouseModels = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/house-models');
        setHouseModels(response.data); // Store the response data
      } catch (error) {
        setMessage('Error fetching house models');
      }
    };
    fetchHouseModels();
  }, []);

  return (
    <div className="house-models-view">
      <h2>House Models</h2>
      {message && <p>{message}</p>}

      <div className="house-models-grid">
        {houseModels.length === 0 ? (
          <p>No house models available</p>
        ) : (
          houseModels.map((house) => (
            <div key={house.id} className="house-model-card">
              <img
                src={`http://localhost:5000/${house.picture}`} // Dynamic image path from backend
                alt={house.name}
                className="house-model-image"
              />
              <div className="house-model-info">
                <h3>{house.name}</h3>
                <p>{house.description}</p>
                <p>Price: LKR {house.price}</p>
                <p>Perch: {house.perch}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HouseModelsView;
