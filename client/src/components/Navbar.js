import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaSignOutAlt, FaCog } from 'react-icons/fa';
import Notifications from './Notifications';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  // Mock notifications data
  const notifications = [
    {
      id: 1,
      title: 'New Transaction',
      message: 'A new transaction has been added',
      type: 'success',
      read: false,
      timestamp: new Date()
    },
    {
      id: 2,
      title: 'System Update',
      message: 'System will be updated tonight',
      type: 'info',
      read: true,
      timestamp: new Date(Date.now() - 3600000)
    }
  ];

  const handleMarkAsRead = (id) => {
    // Handle marking notification as read
    console.log('Mark as read:', id);
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <div className="navbar-brand">
          SafeGo
        </div>
        <ul className="navbar-nav">
          <li>
            <Link to="/dashboard" className={isActive('/dashboard')}>
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/analytics" className={isActive('/analytics')}>
              Analytics
            </Link>
          </li>
          <li>
            <Link to="/transactions" className={isActive('/transactions')}>
              Transactions
            </Link>
          </li>
          <li>
            <Link to="/fee-structure" className={isActive('/fee-structure')}>
              Fee Structure
            </Link>
          </li>
          <li>
            <Link to="/vehicles" className={isActive('/vehicles')}>
              Vehicles
            </Link>
          </li>
          <li>
            <Link to="/reports" className={isActive('/reports')}>
              Reports
            </Link>
          </li>
          <li>
            <Link to="/users" className={isActive('/users')}>
              Users
            </Link>
          </li>
          <li>
            <Notifications 
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
            />
          </li>
          <li>
            <Link to="/settings" className={isActive('/settings')}>
              <FaCog /> Settings
            </Link>
          </li>
          <li>
            <button 
              onClick={onLogout} 
              className="btn btn-danger"
              style={{ background: 'none', border: 'none', color: 'white' }}
            >
              <FaSignOutAlt /> Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
