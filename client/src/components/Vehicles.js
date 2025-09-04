import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaSearch, FaDownload, FaPlus, FaEdit, FaTrash, FaCar, FaTools, FaEye } from 'react-icons/fa';
import { exportToCSV, prepareVehicleData } from '../utils/exportUtils';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await axios.get('/api/vehicles');
      setVehicles(response.data.vehicles || []);
    } catch (error) {
      setError('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = () => {
    setSelectedVehicle(null);
    setShowForm(true);
  };

  const handleEditVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowForm(true);
  };

  const handleViewVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowDetails(true);
  };

  const handleDeleteVehicle = async (id) => {
    if (window.confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/vehicles/${id}`);
        fetchVehicles();
      } catch (error) {
        setError('Failed to delete vehicle');
      }
    }
  };

  const handleExport = () => {
    const exportData = prepareVehicleData(filteredVehicles);
    exportToCSV(exportData, 'vehicles');
  };

  const handleFormSave = () => {
    setShowForm(false);
    setSelectedVehicle(null);
    fetchVehicles();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setSelectedVehicle(null);
  };

  const handleDetailsClose = () => {
    setShowDetails(false);
    setSelectedVehicle(null);
  };

  const filteredVehicles = (vehicles || []).filter(vehicle =>
    vehicle.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'status-completed';
      case 'in_use': return 'status-pending';
      case 'maintenance': return 'status-failed';
      case 'inactive': return 'status-failed';
      default: return 'status-pending';
    }
  };

  if (loading) return <div className="loading">Loading vehicles...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Vehicle Management</h1>
        <p>Manage school bus fleet</p>
      </div>

      <div className="action-bar">
        <div className="search-bar">
          <FaSearch />
          <input
            type="text"
            placeholder="Search by vehicle number or license plate..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <button className="btn btn-primary" style={{ marginRight: '10px' }} onClick={handleExport}>
            <FaDownload /> Export CSV
          </button>
          <button className="btn btn-success" onClick={handleAddVehicle}>
            <FaPlus /> Add Vehicle
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        {filteredVehicles.map((vehicle) => (
          <div key={vehicle._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
              <div>
                <h3>{vehicle.vehicleNumber}</h3>
                <p style={{ color: '#7f8c8d', margin: '5px 0' }}>{vehicle.make} {vehicle.model} ({vehicle.year})</p>
              </div>
              <div>
                <button 
                  className="btn" 
                  style={{ marginRight: '5px', padding: '5px' }}
                  onClick={() => handleViewVehicle(vehicle)}
                  title="View Details"
                >
                  <FaEye />
                </button>
                <button 
                  className="btn" 
                  style={{ marginRight: '5px', padding: '5px' }}
                  onClick={() => handleEditVehicle(vehicle)}
                  title="Edit Vehicle"
                >
                  <FaEdit />
                </button>
                <button 
                  className="btn btn-danger" 
                  style={{ padding: '5px' }}
                  onClick={() => handleDeleteVehicle(vehicle._id)}
                  title="Delete Vehicle"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <div style={{ marginBottom: '8px' }}>
                <FaCar style={{ marginRight: '5px', color: '#7f8c8d' }} />
                <span style={{ color: '#7f8c8d' }}>License: {vehicle.licensePlate}</span>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ color: '#7f8c8d' }}>Capacity: {vehicle.capacity} students</span>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ color: '#7f8c8d' }}>Mileage: {vehicle.mileage?.toLocaleString() || 'N/A'} km</span>
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <div style={{ marginBottom: '5px' }}>
                <strong>Current Driver:</strong> {vehicle.currentDriver?.firstName || 'Unassigned'}
              </div>
              <div style={{ marginBottom: '5px' }}>
                <strong>Assigned Route:</strong> {vehicle.assignedRoute?.routeName || 'Unassigned'}
              </div>
            </div>
            
            <div style={{ 
              backgroundColor: '#d4edda', 
              color: '#155724', 
              padding: '10px', 
              borderRadius: '4px',
              textAlign: 'center',
              marginBottom: '10px'
            }}>
              <span className={`status-badge ${getStatusColor(vehicle.status)}`}>
                {vehicle.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            {vehicle.status === 'maintenance' && (
              <div style={{ 
                backgroundColor: '#fff3cd', 
                color: '#856404', 
                padding: '10px', 
                borderRadius: '4px',
                textAlign: 'center'
              }}>
                <FaTools style={{ marginRight: '5px' }} />
                <strong>Under Maintenance</strong>
              </div>
            )}
          </div>
        ))}
      </div>

      {showForm && (
        <VehicleForm
          vehicle={selectedVehicle}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}

      {showDetails && selectedVehicle && (
        <VehicleDetails
          vehicle={selectedVehicle}
          onClose={handleDetailsClose}
        />
      )}
    </div>
  );
};

// Vehicle Form Component
const VehicleForm = ({ vehicle, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    vehicleNumber: '',
    vehicleType: 'bus',
    capacity: '',
    make: '',
    model: '',
    year: '',
    licensePlate: '',
    status: 'available',
    mileage: '',
    currentDriver: '',
    assignedRoute: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (vehicle) {
      setFormData({
        vehicleNumber: vehicle.vehicleNumber || '',
        vehicleType: vehicle.vehicleType || 'bus',
        capacity: vehicle.capacity || '',
        make: vehicle.make || '',
        model: vehicle.model || '',
        year: vehicle.year || '',
        licensePlate: vehicle.licensePlate || '',
        status: vehicle.status || 'available',
        mileage: vehicle.mileage || '',
        currentDriver: vehicle.currentDriver?._id || '',
        assignedRoute: vehicle.assignedRoute?._id || ''
      });
    }
  }, [vehicle]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (vehicle) {
        await axios.put(`/api/vehicles/${vehicle._id}`, formData);
      } else {
        await axios.post('/api/vehicles', formData);
      }
      onSave();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{vehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
          <button onClick={onCancel} className="btn btn-icon">
            <FaCar />
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="vehicleNumber">Vehicle Number</label>
            <input
              type="text"
              id="vehicleNumber"
              name="vehicleNumber"
              value={formData.vehicleNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="vehicleType">Vehicle Type</label>
            <select
              id="vehicleType"
              name="vehicleType"
              value={formData.vehicleType}
              onChange={handleChange}
            >
              <option value="bus">School Bus</option>
              <option value="minibus">Minibus</option>
              <option value="van">Van</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="capacity">Capacity</label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="make">Make</label>
            <input
              type="text"
              id="make"
              name="make"
              value={formData.make}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="model">Model</label>
            <input
              type="text"
              id="model"
              name="model"
              value={formData.model}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="year">Year</label>
            <input
              type="number"
              id="year"
              name="year"
              value={formData.year}
              onChange={handleChange}
              min="1900"
              max="2030"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="licensePlate">License Plate</label>
            <input
              type="text"
              id="licensePlate"
              name="licensePlate"
              value={formData.licensePlate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="available">Available</option>
              <option value="in_use">In Use</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mileage">Mileage (km)</label>
            <input
              type="number"
              id="mileage"
              name="mileage"
              value={formData.mileage}
              onChange={handleChange}
              min="0"
            />
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FaCar /> {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Vehicle Details Modal Component
const VehicleDetails = ({ vehicle, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Vehicle Details</h2>
          <button onClick={onClose} className="btn btn-icon">
            <FaCar />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Vehicle Number</label>
            <p>{vehicle.vehicleNumber}</p>
          </div>

          <div className="form-group">
            <label>Make & Model</label>
            <p>{vehicle.make} {vehicle.model} ({vehicle.year})</p>
          </div>

          <div className="form-group">
            <label>License Plate</label>
            <p>{vehicle.licensePlate}</p>
          </div>

          <div className="form-group">
            <label>Capacity</label>
            <p>{vehicle.capacity} students</p>
          </div>

          <div className="form-group">
            <label>Status</label>
            <p>
              <span className={`status-badge status-${vehicle.status}`}>
                {vehicle.status.replace('_', ' ').toUpperCase()}
              </span>
            </p>
          </div>

          <div className="form-group">
            <label>Mileage</label>
            <p>{vehicle.mileage?.toLocaleString() || 'N/A'} km</p>
          </div>

          <div className="form-group">
            <label>Current Driver</label>
            <p>{vehicle.currentDriver?.firstName || 'Unassigned'}</p>
          </div>

          <div className="form-group">
            <label>Assigned Route</label>
            <p>{vehicle.assignedRoute?.routeName || 'Unassigned'}</p>
          </div>

          <div className="form-group">
            <label>Vehicle Type</label>
            <p>{vehicle.vehicleType}</p>
          </div>

          <div className="form-group">
            <label>Date Added</label>
            <p>{new Date(vehicle.createdAt).toLocaleDateString()}</p>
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

export default Vehicles;
