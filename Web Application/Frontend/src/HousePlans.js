// HousePlans.js - User-Facing Viewer with Advanced Filtering
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HousePlans.css'; // Import the CSS file

const API_BASE_URL = 'http://localhost:5000/api/house-plans'; // Your backend API base URL

const HousePlans = () => {
    const [housePlans, setHousePlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    // State for all filter parameters
    const [filters, setFilters] = useState({
        bedrooms: '', bathrooms: '', kitchens: '', floors: '',
        min_perches: '', max_perches: '', search: '',
        living_room: false, dining_room: false, entry: false,
        garage: false, laundry_room: false,
        walk_in: false, balcony: false, closet: false
    });

    // Fetch whenever filters change (debounced). Kept inline to satisfy exhaustive-deps.
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const debounceId = setTimeout(async () => {
      try {
        setLoading(true);
        setMessage('');

        // Construct query parameters from filters
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (typeof value === 'boolean') {
            if (value) params.append(key, 'true'); // only true flags
          } else if (value !== '') {
            params.append(key, value);
          }
        });

        const { data } = await axios.get(
          `${API_BASE_URL}?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!isMounted) return;
        setHousePlans(Array.isArray(data) ? data : []);
        setMessage('House plans loaded successfully.');
      } catch (error) {
        if (!isMounted) return;

        // Ignore aborts; report real errors
        // Axios v1 uses code === 'ERR_CANCELED' for aborts
        if (error?.code !== 'ERR_CANCELED') {
          console.error('Error fetching house plans:', error);
          setMessage('Failed to load house plans. Please ensure the backend is running and connected to the database.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }, 300); // debounce typing by 300ms

    return () => {
      isMounted = false;
      controller.abort();
      clearTimeout(debounceId);
    };
  }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const clearFilters = () => {
        setFilters({
            bedrooms: '', bathrooms: '', kitchens: '', floors: '',
            min_perches: '', max_perches: '', search: '',
            living_room: false, dining_room: false, entry: false,
            garage: false, laundry_room: false,
            walk_in: false, balcony: false, closet: false
        });
    };

    if (loading && housePlans.length === 0) { // Only show loading if no plans are already displayed
        return (
            <div className="house-plans-container">
                <div className="house-plans-loading">
                    <p>Loading house plans...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="house-plans-container">
            <div className="house-plans-content">
                <h1 className="house-plans-title">🏡 House Plan Recommendations</h1>

                {/* Filtering Form */}
                <div className="house-plans-filters">
                    <h2>Tell us what you're looking for:</h2>
                    <div className="house-plans-filter-grid">
                        <div className="house-plans-filter-group">
                            <label htmlFor="bedrooms">Bedrooms:</label>
                            <input 
                                type="number" 
                                id="bedrooms" 
                                name="bedrooms" 
                                value={filters.bedrooms} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="Any" 
                            />
                        </div>
                        <div className="house-plans-filter-group">
                            <label htmlFor="bathrooms">Bathrooms:</label>
                            <input 
                                type="number" 
                                id="bathrooms" 
                                name="bathrooms" 
                                value={filters.bathrooms} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="Any" 
                            />
                        </div>
                        <div className="house-plans-filter-group">
                            <label htmlFor="kitchens">Kitchens:</label>
                            <input 
                                type="number" 
                                id="kitchens" 
                                name="kitchens" 
                                value={filters.kitchens} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="Any" 
                            />
                        </div>
                        <div className="house-plans-filter-group">
                            <label htmlFor="floors">Floors:</label>
                            <input 
                                type="number" 
                                id="floors" 
                                name="floors" 
                                value={filters.floors} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="Any" 
                            />
                        </div>
                        <div className="house-plans-filter-group">
                            <label htmlFor="min_perches">Min. Perches:</label>
                            <input 
                                type="number" 
                                id="min_perches" 
                                name="min_perches" 
                                value={filters.min_perches} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="Min" 
                            />
                        </div>
                        <div className="house-plans-filter-group">
                            <label htmlFor="max_perches">Max. Perches:</label>
                            <input 
                                type="number" 
                                id="max_perches" 
                                name="max_perches" 
                                value={filters.max_perches} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="Max" 
                            />
                        </div>
                        <div className="house-plans-filter-group" style={{gridColumn: 'span 2'}}>
                            <label htmlFor="search">Search Keywords (Name/Description):</label>
                            <input 
                                type="text" 
                                id="search" 
                                name="search" 
                                value={filters.search} 
                                onChange={handleFilterChange} 
                                className="house-plans-input" 
                                placeholder="e.g., 'modern' or 'large kitchen'" 
                            />
                        </div>
                    </div>

                    <h3>Include Specific Rooms/Features:</h3>
                    <div className="house-plans-checkbox-grid">
                        {['living_room', 'dining_room', 'entry', 'garage', 'laundry_room'].map(feature => (
                            <div key={feature} className="house-plans-checkbox-group">
                                <input 
                                    type="checkbox" 
                                    id={feature} 
                                    name={feature} 
                                    checked={filters[feature]} 
                                    onChange={handleFilterChange} 
                                    className="house-plans-checkbox" 
                                />
                                <label htmlFor={feature} className="house-plans-checkbox-label">
                                    {feature.replace('_', ' ')}
                                </label>
                            </div>
                        ))}
                    </div>

                    <h3>Additional Options:</h3>
                    <div className="house-plans-checkbox-grid">
                        {['walk in', 'balcony', 'closet'].map(option => (
                            <div key={option} className="house-plans-checkbox-group">
                                <input 
                                    type="checkbox" 
                                    id={option.replace(' ', '_')} 
                                    name={option.replace(' ', '_')} 
                                    value={option} 
                                    checked={filters[option.replace(' ', '_')]} 
                                    onChange={handleFilterChange} 
                                    className="house-plans-checkbox" 
                                />
                                <label htmlFor={option.replace(' ', '_')} className="house-plans-checkbox-label">
                                    {option}
                                </label>
                            </div>
                        ))}
                    </div>

                    <div className="house-plans-clear-container">
                        <button
                            onClick={clearFilters}
                            className="house-plans-clear-btn"
                            disabled={loading}
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>

                {message && (
                    <p className={`house-plans-message ${message.includes('Failed') ? 'error' : 'success'}`}>
                        {message}
                    </p>
                )}

                {housePlans.length === 0 && !loading ? (
                    <p className="house-plans-message info">No house plans found matching your criteria. Try adjusting your filters.</p>
                ) : (
                    <div className="house-plans-grid">
                        {housePlans.map((plan) => (
                            <div key={plan.id} className="house-plan-card">
                                <img
                                    src={`http://localhost:5000${plan.plan_image_url}`} // Use base URL + relative path
                                    alt={plan.name}
                                    className="house-plan-image"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://placehold.co/400x200/FF0000/FFFFFF?text=Image+Not+Available';
                                    }}
                                />
                                <div className="house-plan-content">
                                    <h2 className="house-plan-name">{plan.name}</h2>
                                    <p className="house-plan-description">{plan.description}</p>
                                    <div className="house-plan-details">
                                        <p><span className="house-plan-detail-label">Bedrooms:</span> {plan.num_bedrooms || 'N/A'} | <span className="house-plan-detail-label">Bathrooms:</span> {plan.num_bathrooms || 'N/A'} | <span className="house-plan-detail-label">Kitchens:</span> {plan.num_kitchens || 'N/A'}</p>
                                        <p><span className="house-plan-detail-label">Floors:</span> {plan.num_floors || 'N/A'} | <span className="house-plan-detail-label">Perches:</span> {plan.perches || 'N/A'}</p>
                                    </div>
                                    <div className="house-plan-features">
                                        <p className="house-plan-feature"><span className="house-plan-feature-label">Living Room:</span> {plan.living_room ? 'Yes' : 'No'}</p>
                                        <p className="house-plan-feature"><span className="house-plan-feature-label">Dining Room:</span> {plan.dining_room ? 'Yes' : 'No'}</p>
                                        <p className="house-plan-feature"><span className="house-plan-feature-label">Entry:</span> {plan.entry ? 'Yes' : 'No'}</p>
                                        <p className="house-plan-feature"><span className="house-plan-feature-label">Garage:</span> {plan.garage ? 'Yes' : 'No'}</p>
                                        <p className="house-plan-feature"><span className="house-plan-feature-label">Laundry Room:</span> {plan.laundry_room ? 'Yes' : 'No'}</p>
                                        <p className="house-plan-feature"><span className="house-plan-feature-label">Options:</span> {plan.options && plan.options.length > 0 ? plan.options.join(', ') : 'None'}</p>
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

export default HousePlans;