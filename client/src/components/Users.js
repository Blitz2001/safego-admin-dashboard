import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaSearch, FaDownload, FaPlus, FaEdit, FaTrash, FaEye, FaUser } from 'react-icons/fa';
import { exportToCSV, prepareUserData } from '../utils/exportUtils';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data.users || []);
    } catch (error) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = () => {
    setSelectedUser(null);
    setShowForm(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowForm(true);
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowDetails(true);
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/users/${id}`);
        fetchUsers();
      } catch (error) {
        setError('Failed to delete user');
      }
    }
  };

  const handleExport = () => {
    const exportData = prepareUserData(filteredUsers);
    exportToCSV(exportData, 'users');
  };

  const handleFormSave = () => {
    setShowForm(false);
    setSelectedUser(null);
    fetchUsers();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setSelectedUser(null);
  };

  const handleDetailsClose = () => {
    setShowDetails(false);
    setSelectedUser(null);
  };

  const filteredUsers = users.filter(user =>
    user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'status-failed';
      case 'driver': return 'status-pending';
      case 'coordinator': return 'status-completed';
      case 'parent': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  if (loading) return <div className="loading">Loading users...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Users</h1>
        <p>Manage user accounts</p>
      </div>

      <div className="action-bar">
        <div className="search-bar">
          <FaSearch />
          <input
            type="text"
            placeholder="Search by name, email, or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <button className="btn btn-primary" style={{ marginRight: '10px' }} onClick={handleExport}>
            <FaDownload /> Export CSV
          </button>
          <button className="btn btn-success" onClick={handleAddUser}>
            <FaPlus /> Add User
          </button>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>ROLE</th>
              <th>STATUS</th>
              <th>PHONE</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user._id}>
                <td>{user.firstName} {user.lastName}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`status-badge ${getRoleColor(user.role)}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${user.isActive ? 'status-completed' : 'status-failed'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>{user.phone || 'N/A'}</td>
                <td>
                  <button 
                    className="btn" 
                    style={{ marginRight: '5px', padding: '5px' }}
                    onClick={() => handleViewUser(user)}
                    title="View Details"
                  >
                    <FaEye />
                  </button>
                  <button 
                    className="btn" 
                    style={{ marginRight: '5px', padding: '5px' }}
                    onClick={() => handleEditUser(user)}
                    title="Edit User"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="btn btn-danger" 
                    style={{ padding: '5px' }}
                    onClick={() => handleDeleteUser(user._id)}
                    title="Delete User"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <UserForm
          user={selectedUser}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}

      {showDetails && selectedUser && (
        <UserDetails
          user={selectedUser}
          onClose={handleDetailsClose}
        />
      )}
    </div>
  );
};

// User Form Component
const UserForm = ({ user, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    role: 'parent',
    phone: '',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        username: user.username || '',
        password: '', // Don't populate password for security
        role: user.role || 'parent',
        phone: user.phone || '',
        isActive: user.isActive !== undefined ? user.isActive : true
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = { ...formData };
      if (!submitData.password) {
        delete submitData.password; // Don't send empty password
      }

      if (user) {
        await axios.put(`/api/users/${user._id}`, submitData);
      } else {
        await axios.post('/api/users', submitData);
      }
      onSave();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{user ? 'Edit User' : 'Add New User'}</h2>
          <button onClick={onCancel} className="btn btn-icon">
            <FaUser />
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">{user ? 'New Password (leave blank to keep current)' : 'Password'}</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required={!user}
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="parent">Parent</option>
              <option value="driver">Driver</option>
              <option value="coordinator">Coordinator</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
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
              <FaUser /> {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// User Details Modal Component
const UserDetails = ({ user, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>User Details</h2>
          <button onClick={onClose} className="btn btn-icon">
            <FaUser />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Name</label>
            <p>{user.firstName} {user.lastName}</p>
          </div>

          <div className="form-group">
            <label>Email</label>
            <p>{user.email}</p>
          </div>

          <div className="form-group">
            <label>Username</label>
            <p>{user.username}</p>
          </div>

          <div className="form-group">
            <label>Role</label>
            <p>
              <span className={`status-badge status-${user.role}`}>
                {user.role}
              </span>
            </p>
          </div>

          <div className="form-group">
            <label>Status</label>
            <p>
              <span className={`status-badge ${user.isActive ? 'status-completed' : 'status-failed'}`}>
                {user.isActive ? 'Active' : 'Inactive'}
              </span>
            </p>
          </div>

          <div className="form-group">
            <label>Phone</label>
            <p>{user.phone || 'N/A'}</p>
          </div>

          <div className="form-group">
            <label>Date Created</label>
            <p>{new Date(user.createdAt).toLocaleDateString()}</p>
          </div>

          {user.lastLogin && (
            <div className="form-group">
              <label>Last Login</label>
              <p>{new Date(user.lastLogin).toLocaleString()}</p>
            </div>
          )}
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

export default Users;
