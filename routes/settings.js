const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Mock settings data - in production, this would be stored in database
let systemSettings = {
  systemName: 'SafeGo Admin Dashboard',
  emailNotifications: true,
  maintenanceMode: false,
  autoBackup: true,
  theme: 'light',
  language: 'en',
  timezone: 'UTC',
  currency: 'USD',
  sessionTimeout: 30,
  maxLoginAttempts: 5,
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true
  }
};

// Get system settings
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    res.json(systemSettings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load settings' });
  }
});

// Update system settings
router.put('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const updates = req.body;
    
    // Validate settings
    if (updates.systemName && updates.systemName.length < 3) {
      return res.status(400).json({ message: 'System name must be at least 3 characters' });
    }
    
    if (updates.sessionTimeout && (updates.sessionTimeout < 5 || updates.sessionTimeout > 480)) {
      return res.status(400).json({ message: 'Session timeout must be between 5 and 480 minutes' });
    }
    
    // Update settings
    systemSettings = {
      ...systemSettings,
      ...updates
    };
    
    res.json({ 
      message: 'Settings updated successfully',
      settings: systemSettings 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update settings' });
  }
});

// Get specific setting
router.get('/:key', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    const value = systemSettings[key];
    
    if (value === undefined) {
      return res.status(404).json({ message: 'Setting not found' });
    }
    
    res.json({ key, value });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get setting' });
  }
});

// Update specific setting
router.put('/:key', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;
    
    if (systemSettings[key] === undefined) {
      return res.status(404).json({ message: 'Setting not found' });
    }
    
    // Validate specific settings
    if (key === 'systemName' && value.length < 3) {
      return res.status(400).json({ message: 'System name must be at least 3 characters' });
    }
    
    if (key === 'sessionTimeout' && (value < 5 || value > 480)) {
      return res.status(400).json({ message: 'Session timeout must be between 5 and 480 minutes' });
    }
    
    systemSettings[key] = value;
    
    res.json({ 
      message: 'Setting updated successfully',
      key,
      value 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update setting' });
  }
});

// Reset settings to defaults
router.post('/reset', authenticateToken, requireAdmin, async (req, res) => {
  try {
    systemSettings = {
      systemName: 'SafeGo Admin Dashboard',
      emailNotifications: true,
      maintenanceMode: false,
      autoBackup: true,
      theme: 'light',
      language: 'en',
      timezone: 'UTC',
      currency: 'USD',
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true
      }
    };
    
    res.json({ 
      message: 'Settings reset to defaults',
      settings: systemSettings 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reset settings' });
  }
});

// Export settings
router.get('/export/json', authenticateToken, requireAdmin, async (req, res) => {
  try {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="settings.json"');
    res.json(systemSettings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to export settings' });
  }
});

module.exports = router;
