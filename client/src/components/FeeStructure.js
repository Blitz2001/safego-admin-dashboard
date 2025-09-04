import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaSearch, FaDownload, FaPlus, FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import { exportToCSV, prepareFeeStructureData } from '../utils/exportUtils';

const FeeStructure = () => {
  const [feeStructures, setFeeStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedFeeStructure, setSelectedFeeStructure] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchFeeStructures();
  }, []);

  const fetchFeeStructures = async () => {
    try {
      const response = await axios.get('/api/fee-structure');
      setFeeStructures(response.data.feeStructures || []);
    } catch (error) {
      setError('Failed to load fee structures');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFeeStructure = () => {
    setSelectedFeeStructure(null);
    setShowForm(true);
  };

  const handleEditFeeStructure = (feeStructure) => {
    setSelectedFeeStructure(feeStructure);
    setShowForm(true);
  };

  const handleViewFeeStructure = (feeStructure) => {
    setSelectedFeeStructure(feeStructure);
    setShowDetails(true);
  };

  const handleDeleteFeeStructure = async (id) => {
    if (window.confirm('Are you sure you want to delete this fee structure? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/fee-structure/${id}`);
        fetchFeeStructures();
      } catch (error) {
        setError('Failed to delete fee structure');
      }
    }
  };

  const handleExport = () => {
    const exportData = prepareFeeStructureData(filteredFeeStructures);
    exportToCSV(exportData, 'fee-structures');
  };

  const handleFormSave = () => {
    setShowForm(false);
    setSelectedFeeStructure(null);
    fetchFeeStructures();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setSelectedFeeStructure(null);
  };

  const handleDetailsClose = () => {
    setShowDetails(false);
    setSelectedFeeStructure(null);
  };

  const filteredFeeStructures = (feeStructures || []).filter(feeStructure =>
    feeStructure.routeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feeStructure.routeCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loading">Loading fee structures...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Fee Structure</h1>
        <p>Manage transportation fees</p>
      </div>

      <div className="action-bar">
        <div className="search-bar">
          <FaSearch />
          <input
            type="text"
            placeholder="Search by route name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <button className="btn btn-primary" style={{ marginRight: '10px' }} onClick={handleExport}>
            <FaDownload /> Export CSV
          </button>
          <button className="btn btn-success" onClick={handleAddFeeStructure}>
            <FaPlus /> Add Fee Structure
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        {filteredFeeStructures.map((feeStructure) => (
          <div key={feeStructure._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
              <div>
                <h3>{feeStructure.routeName}</h3>
                <p style={{ color: '#7f8c8d', margin: '5px 0' }}>Code: {feeStructure.routeCode}</p>
              </div>
              <div>
                <button 
                  className="btn" 
                  style={{ marginRight: '5px', padding: '5px' }}
                  onClick={() => handleViewFeeStructure(feeStructure)}
                  title="View Details"
                >
                  <FaEye />
                </button>
                <button 
                  className="btn" 
                  style={{ marginRight: '5px', padding: '5px' }}
                  onClick={() => handleEditFeeStructure(feeStructure)}
                  title="Edit Fee Structure"
                >
                  <FaEdit />
                </button>
                <button 
                  className="btn btn-danger" 
                  style={{ padding: '5px' }}
                  onClick={() => handleDeleteFeeStructure(feeStructure._id)}
                  title="Delete Fee Structure"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ color: '#7f8c8d' }}>Distance: {feeStructure.distance} {feeStructure.distanceUnit}</span>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ color: '#7f8c8d' }}>Destination: {feeStructure.destination}</span>
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <div style={{ marginBottom: '5px' }}>
                <strong>Monthly Fee:</strong> ${feeStructure.pricing.monthly}
              </div>
              <div style={{ marginBottom: '5px' }}>
                <strong>Yearly Fee:</strong> ${feeStructure.pricing.yearly}
              </div>
              {feeStructure.discount && (
                <div style={{ marginBottom: '5px' }}>
                  <strong>Yearly Discount:</strong> {feeStructure.discount.yearlyDiscount || 0}%
                </div>
              )}
            </div>
            
            <div style={{ 
              backgroundColor: feeStructure.isActive ? '#d4edda' : '#f8d7da', 
              color: feeStructure.isActive ? '#155724' : '#721c24', 
              padding: '10px', 
              borderRadius: '4px',
              textAlign: 'center'
            }}>
              <span className={`status-badge ${feeStructure.isActive ? 'status-completed' : 'status-failed'}`}>
                {feeStructure.isActive ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <FeeStructureForm
          feeStructure={selectedFeeStructure}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}

      {showDetails && selectedFeeStructure && (
        <FeeStructureDetails
          feeStructure={selectedFeeStructure}
          onClose={handleDetailsClose}
        />
      )}
    </div>
  );
};

// Fee Structure Form Component
const FeeStructureForm = ({ feeStructure, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    routeName: '',
    routeCode: '',
    distance: '',
    distanceUnit: 'km',
    destination: '',
    pricing: {
      monthly: '',
      yearly: ''
    },
    discount: {
      yearlyDiscount: '',
      monthlyDiscount: ''
    },
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (feeStructure) {
      setFormData({
        routeName: feeStructure.routeName || '',
        routeCode: feeStructure.routeCode || '',
        distance: feeStructure.distance || '',
        distanceUnit: feeStructure.distanceUnit || 'km',
        destination: feeStructure.destination || '',
        pricing: {
          monthly: feeStructure.pricing?.monthly || '',
          yearly: feeStructure.pricing?.yearly || ''
        },
        discount: {
          yearlyDiscount: feeStructure.discount?.yearlyDiscount || '',
          monthlyDiscount: feeStructure.discount?.monthlyDiscount || ''
        },
        isActive: feeStructure.isActive !== undefined ? feeStructure.isActive : true
      });
    }
  }, [feeStructure]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (feeStructure) {
        await axios.put(`/api/fee-structure/${feeStructure._id}`, formData);
      } else {
        await axios.post('/api/fee-structure', formData);
      }
      onSave();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save fee structure');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{feeStructure ? 'Edit Fee Structure' : 'Add New Fee Structure'}</h2>
          <button onClick={onCancel} className="btn btn-icon">
            <FaEdit />
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="routeName">Route Name</label>
            <input
              type="text"
              id="routeName"
              name="routeName"
              value={formData.routeName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="routeCode">Route Code</label>
            <input
              type="text"
              id="routeCode"
              name="routeCode"
              value={formData.routeCode}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="distance">Distance</label>
            <input
              type="number"
              id="distance"
              name="distance"
              value={formData.distance}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="distanceUnit">Distance Unit</label>
            <select
              id="distanceUnit"
              name="distanceUnit"
              value={formData.distanceUnit}
              onChange={handleChange}
            >
              <option value="km">Kilometers</option>
              <option value="miles">Miles</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination">Destination</label>
            <input
              type="text"
              id="destination"
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="monthlyPrice">Monthly Price ($)</label>
            <input
              type="number"
              id="monthlyPrice"
              name="pricing.monthly"
              value={formData.pricing.monthly}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="yearlyPrice">Yearly Price ($)</label>
            <input
              type="number"
              id="yearlyPrice"
              name="pricing.yearly"
              value={formData.pricing.yearly}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="yearlyDiscount">Yearly Discount (%)</label>
            <input
              type="number"
              id="yearlyDiscount"
              name="discount.yearlyDiscount"
              value={formData.discount.yearlyDiscount}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>

          <div className="form-group">
            <label htmlFor="monthlyDiscount">Monthly Discount (%)</label>
            <input
              type="number"
              id="monthlyDiscount"
              name="discount.monthlyDiscount"
              value={formData.discount.monthlyDiscount}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              Active
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaEdit /> {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Fee Structure Details Modal Component
const FeeStructureDetails = ({ feeStructure, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Fee Structure Details</h2>
          <button onClick={onClose} className="btn btn-icon">
            <FaEye />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Route Name</label>
            <p>{feeStructure.routeName}</p>
          </div>

          <div className="form-group">
            <label>Route Code</label>
            <p>{feeStructure.routeCode}</p>
          </div>

          <div className="form-group">
            <label>Distance</label>
            <p>{feeStructure.distance} {feeStructure.distanceUnit}</p>
          </div>

          <div className="form-group">
            <label>Destination</label>
            <p>{feeStructure.destination}</p>
          </div>

          <div className="form-group">
            <label>Monthly Price</label>
            <p>${feeStructure.pricing?.monthly}</p>
          </div>

          <div className="form-group">
            <label>Yearly Price</label>
            <p>${feeStructure.pricing?.yearly}</p>
          </div>

          {feeStructure.discount && (
            <div className="form-group">
              <label>Yearly Discount</label>
              <p>{feeStructure.discount.yearlyDiscount || 0}%</p>
            </div>
          )}

          {feeStructure.discount && (
            <div className="form-group">
              <label>Monthly Discount</label>
              <p>{feeStructure.discount.monthlyDiscount || 0}%</p>
            </div>
          )}

          <div className="form-group">
            <label>Status</label>
            <p>
              <span className={`status-badge ${feeStructure.isActive ? 'status-completed' : 'status-failed'}`}>
                {feeStructure.isActive ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </p>
          </div>

          <div className="form-group">
            <label>Date Created</label>
            <p>{new Date(feeStructure.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeeStructure;
