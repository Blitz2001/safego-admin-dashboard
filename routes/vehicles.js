const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');

// Get all vehicles with filtering and pagination
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      type,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (status) filter.status = status;
    if (type) filter.type = type;
    
    if (search) {
      filter.$or = [
        { vehicleNumber: { $regex: search, $options: 'i' } },
        { assignedRoute: { $regex: search, $options: 'i' } },
        { currentLocation: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get vehicles with pagination
    const vehicles = await Vehicle.find(filter)
      .populate('currentDriver', 'firstName lastName email phone')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Vehicle.countDocuments(filter);

    // Get summary statistics
    const summary = await Vehicle.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalVehicles: { $sum: 1 },
          activeVehicles: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          maintenanceVehicles: { $sum: { $cond: [{ $eq: ['$status', 'maintenance'] }, 1, 0] } },
          totalCapacity: { $sum: '$capacity' }
        }
      }
    ]);

    // Get status distribution
    const statusDistribution = await Vehicle.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      vehicles,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      },
      summary: summary[0] || { totalVehicles: 0, activeVehicles: 0, maintenanceVehicles: 0, totalCapacity: 0 },
      statusDistribution
    });
  } catch (error) {
    console.error('Vehicles error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single vehicle
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('currentDriver', 'firstName lastName email phone');
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    
    res.json(vehicle);
  } catch (error) {
    console.error('Vehicle detail error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create vehicle
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      vehicleNumber,
      type,
      capacity,
      assignedDriver,
      assignedRoute,
      currentLocation,
      safetyEquipment
    } = req.body;

    // Validate required fields
    if (!vehicleNumber || !type || !capacity) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if vehicle number already exists
    const existingVehicle = await Vehicle.findOne({ vehicleNumber });
    if (existingVehicle) {
      return res.status(400).json({ message: 'Vehicle number already exists' });
    }

    // Check if driver exists if assigned
    if (assignedDriver) {
      const driver = await User.findById(assignedDriver);
      if (!driver || driver.role !== 'driver') {
        return res.status(400).json({ message: 'Invalid driver assignment' });
      }
    }

    const vehicle = new Vehicle({
      vehicleNumber,
      type,
      capacity: parseInt(capacity),
      assignedDriver,
      assignedRoute,
      currentLocation,
      safetyEquipment: safetyEquipment || [],
      status: 'active',
      maintenanceRecords: []
    });

    await vehicle.save();
    
    const populatedVehicle = await Vehicle.findById(vehicle._id)
      .populate('assignedDriver', 'firstName lastName email phone');

    res.status(201).json(populatedVehicle);
  } catch (error) {
    console.error('Create vehicle error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update vehicle
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check if vehicle number is being changed and if it already exists
    if (req.body.vehicleNumber && req.body.vehicleNumber !== vehicle.vehicleNumber) {
      const existingVehicle = await Vehicle.findOne({ 
        vehicleNumber: req.body.vehicleNumber,
        _id: { $ne: req.params.id }
      });
      if (existingVehicle) {
        return res.status(400).json({ message: 'Vehicle number already exists' });
      }
    }

    // Check if driver exists if being assigned
    if (req.body.assignedDriver) {
      const driver = await User.findById(req.body.assignedDriver);
      if (!driver || driver.role !== 'driver') {
        return res.status(400).json({ message: 'Invalid driver assignment' });
      }
    }

    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedDriver', 'firstName lastName email phone');

    res.json(updatedVehicle);
  } catch (error) {
    console.error('Update vehicle error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete vehicle (soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Soft delete by updating status
    vehicle.status = 'inactive';
    await vehicle.save();

    res.json({ message: 'Vehicle deactivated successfully' });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add maintenance record
router.post('/:id/maintenance', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { description, cost, date, type } = req.body;

    if (!description || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const maintenanceRecord = {
      description,
      cost: parseFloat(cost) || 0,
      date: new Date(date),
      type: type || 'routine',
      createdAt: new Date()
    };

    vehicle.maintenanceRecords.push(maintenanceRecord);
    vehicle.status = 'maintenance';
    await vehicle.save();

    res.json(vehicle);
  } catch (error) {
    console.error('Add maintenance record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get vehicle analytics
router.get('/analytics/summary', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get vehicle status distribution
    const statusDistribution = await Vehicle.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' }
        }
      }
    ]);

    // Get vehicle type distribution
    const typeDistribution = await Vehicle.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' },
          avgCapacity: { $avg: '$capacity' }
        }
      }
    ]);

    // Get maintenance statistics
    const maintenanceStats = await Vehicle.aggregate([
      {
        $group: {
          _id: null,
          totalMaintenanceRecords: { $sum: { $size: '$maintenanceRecords' } },
          totalMaintenanceCost: {
            $sum: {
              $reduce: {
                input: '$maintenanceRecords',
                initialValue: 0,
                in: { $add: ['$$value', '$$this.cost'] }
              }
            }
          }
        }
      }
    ]);

    // Get recent maintenance records
    const recentMaintenance = await Vehicle.aggregate([
      { $unwind: '$maintenanceRecords' },
      { $sort: { 'maintenanceRecords.date': -1 } },
      { $limit: 10 },
      {
        $project: {
          vehicleNumber: 1,
          'maintenance.description': '$maintenanceRecords.description',
          'maintenance.cost': '$maintenanceRecords.cost',
          'maintenance.date': '$maintenanceRecords.date',
          'maintenance.type': '$maintenanceRecords.type'
        }
      }
    ]);

    // Get driver assignment statistics
    const driverStats = await Vehicle.aggregate([
      {
        $group: {
          _id: '$assignedDriver',
          vehicleCount: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' }
        }
      },
      { $match: { _id: { $ne: null } } },
      { $sort: { vehicleCount: -1 } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'driver'
        }
      },
      { $unwind: '$driver' },
      {
        $project: {
          driverName: { $concat: ['$driver.firstName', ' ', '$driver.lastName'] },
          driverEmail: '$driver.email',
          vehicleCount: 1,
          totalCapacity: 1
        }
      }
    ]);

    res.json({
      statusDistribution,
      typeDistribution,
      maintenanceStats: maintenanceStats[0] || { totalMaintenanceRecords: 0, totalMaintenanceCost: 0 },
      recentMaintenance,
      driverStats
    });
  } catch (error) {
    console.error('Vehicle analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available drivers for assignment
router.get('/suggestions/drivers', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const drivers = await User.find({ 
      role: 'driver', 
      isActive: true 
    })
      .select('firstName lastName email phone')
      .sort({ firstName: 1 });

    res.json(drivers);
  } catch (error) {
    console.error('Driver suggestions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get vehicle suggestions for assignment
router.get('/suggestions/vehicles', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ 
      status: 'active',
      assignedDriver: { $exists: false }
    })
      .select('vehicleNumber type capacity')
      .sort({ vehicleNumber: 1 });

    res.json(vehicles);
  } catch (error) {
    console.error('Vehicle suggestions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
