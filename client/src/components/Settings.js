import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaSave, FaCog, FaShieldAlt, FaBell, FaPalette, FaDatabase } from 'react-icons/fa';

const Settings = () => {
  const [settings, setSettings] = useState({
    systemName: 'SafeGo Admin Dashboard',
    emailNotifications: true,
    maintenanceMode: false,
    autoBackup: true,
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    currency: 'USD'
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await axios.get('/api/settings');
      setSettings(response.data);
    } catch (error) {
      console.log('Using default settings');
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await axios.put('/api/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Configure system preferences</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        
        {/* General Settings */}
        <div className="card">
          <div className="card-header">
            <FaCog style={{ marginRight: '10px' }} />
            <h3>General Settings</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="systemName">System Name</label>
              <input
                type="text"
                id="systemName"
                value={settings.systemName}
                onChange={(e) => handleChange('systemName', e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="timezone">Timezone</label>
              <select
                id="timezone"
                value={settings.timezone}
                onChange={(e) => handleChange('timezone', e.target.value)}
              >
                <option value="UTC">UTC</option>
                <option value="EST">Eastern Time</option>
                <option value="PST">Pacific Time</option>
                <option value="GMT">GMT</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="currency">Currency</label>
              <select
                id="currency"
                value={settings.currency}
                onChange={(e) => handleChange('currency', e.target.value)}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD (C$)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="card-header">
            <FaBell style={{ marginRight: '10px' }} />
            <h3>Notifications</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                />
                Enable Email Notifications
              </label>
            </div>
            
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.autoBackup}
                  onChange={(e) => handleChange('autoBackup', e.target.checked)}
                />
                Enable Auto Backup
              </label>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <div className="card-header">
            <FaShieldAlt style={{ marginRight: '10px' }} />
            <h3>Security</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                />
                Maintenance Mode
              </label>
            </div>
            
            <div className="form-group">
              <label>Session Timeout (minutes)</label>
              <input
                type="number"
                value="30"
                min="5"
                max="480"
                disabled
              />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="card">
          <div className="card-header">
            <FaPalette style={{ marginRight: '10px' }} />
            <h3>Appearance</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="theme">Theme</label>
              <select
                id="theme"
                value={settings.theme}
                onChange={(e) => handleChange('theme', e.target.value)}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="language">Language</label>
              <select
                id="language"
                value={settings.language}
                onChange={(e) => handleChange('language', e.target.value)}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>
          </div>
        </div>

        {/* Database */}
        <div className="card">
          <div className="card-header">
            <FaDatabase style={{ marginRight: '10px' }} />
            <h3>Database</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label>Last Backup</label>
              <p style={{ color: '#7f8c8d', margin: '5px 0' }}>2024-01-15 14:30:00</p>
            </div>
            
            <div className="form-group">
              <label>Database Size</label>
              <p style={{ color: '#7f8c8d', margin: '5px 0' }}>2.5 MB</p>
            </div>
            
            <button className="btn btn-primary" style={{ marginTop: '10px' }}>
              Create Backup
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '30px' }}>
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3>Save Changes</h3>
              <p style={{ color: '#7f8c8d', margin: '5px 0' }}>
                Click save to apply your changes
              </p>
            </div>
            <div>
              {saved && (
                <span style={{ color: '#28a745', marginRight: '15px' }}>
                  ✓ Settings saved successfully!
                </span>
              )}
              <button 
                className="btn btn-primary" 
                onClick={handleSave}
                disabled={loading}
              >
                <FaSave /> {loading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
