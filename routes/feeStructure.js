const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const FeeStructure = require('../models/FeeStructure');
const Transaction = require('../models/Transaction');

// Get all fee structures with filtering and search
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      isActive,
      routeCode,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (routeCode) filter.routeCode = routeCode;
    
    if (search) {
      filter.$or = [
        { routeName: { $regex: search, $options: 'i' } },
        { routeCode: { $regex: search, $options: 'i' } },
        { destination: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get fee structures with pagination
    const feeStructures = await FeeStructure.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await FeeStructure.countDocuments(filter);

    // Get summary statistics
    const summary = await FeeStructure.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRoutes: { $sum: 1 },
          activeRoutes: { $sum: { $cond: ['$isActive', 1, 0] } },
          totalMonthlyRevenue: { $sum: '$pricing.monthly' },
          totalYearlyRevenue: { $sum: '$pricing.yearly' }
        }
      }
    ]);

    res.json({
      feeStructures,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      },
      summary: summary[0] || { totalRoutes: 0, activeRoutes: 0, totalMonthlyRevenue: 0, totalYearlyRevenue: 0 }
    });
  } catch (error) {
    console.error('Fee structure error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single fee structure
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const feeStructure = await FeeStructure.findById(req.params.id);
    
    if (!feeStructure) {
      return res.status(404).json({ message: 'Fee structure not found' });
    }
    
    res.json(feeStructure);
  } catch (error) {
    console.error('Fee structure detail error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create fee structure
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      routeName,
      routeCode,
      distance,
      distanceUnit,
      destination,
      pricing,
      discount
    } = req.body;

    // Validate required fields
    if (!routeName || !routeCode || !pricing) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if route code already exists
    const existingRoute = await FeeStructure.findOne({ routeCode });
    if (existingRoute) {
      return res.status(400).json({ message: 'Route code already exists' });
    }

    const feeStructure = new FeeStructure({
      routeName,
      routeCode,
      distance: parseFloat(distance) || 0,
      distanceUnit: distanceUnit || 'km',
      destination,
      pricing: {
        monthly: parseFloat(pricing.monthly) || 0,
        yearly: parseFloat(pricing.yearly) || 0
      },
      discount: parseFloat(discount) || 0,
      isActive: true
    });

    await feeStructure.save();
    res.status(201).json(feeStructure);
  } catch (error) {
    console.error('Create fee structure error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update fee structure
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const feeStructure = await FeeStructure.findById(req.params.id);
    
    if (!feeStructure) {
      return res.status(404).json({ message: 'Fee structure not found' });
    }

    // Check if route code is being changed and if it already exists
    if (req.body.routeCode && req.body.routeCode !== feeStructure.routeCode) {
      const existingRoute = await FeeStructure.findOne({ 
        routeCode: req.body.routeCode,
        _id: { $ne: req.params.id }
      });
      if (existingRoute) {
        return res.status(400).json({ message: 'Route code already exists' });
      }
    }

    const updatedFeeStructure = await FeeStructure.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedFeeStructure);
  } catch (error) {
    console.error('Update fee structure error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete fee structure (deactivates)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const feeStructure = await FeeStructure.findById(req.params.id);
    
    if (!feeStructure) {
      return res.status(404).json({ message: 'Fee structure not found' });
    }

    // Soft delete by deactivating
    feeStructure.isActive = false;
    await feeStructure.save();

    res.json({ message: 'Fee structure deactivated successfully' });
  } catch (error) {
    console.error('Delete fee structure error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get fee structure analytics
router.get('/analytics/summary', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get route performance based on transactions
    const routePerformance = await Transaction.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$route',
          totalRevenue: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    // Get fee structure statistics
    const feeStats = await FeeStructure.aggregate([
      {
        $group: {
          _id: null,
          totalRoutes: { $sum: 1 },
          activeRoutes: { $sum: { $cond: ['$isActive', 1, 0] } },
          inactiveRoutes: { $sum: { $cond: ['$isActive', 0, 1] } },
          avgMonthlyPrice: { $avg: '$pricing.monthly' },
          avgYearlyPrice: { $avg: '$pricing.yearly' },
          totalMonthlyRevenue: { $sum: '$pricing.monthly' },
          totalYearlyRevenue: { $sum: '$pricing.yearly' }
        }
      }
    ]);

    // Get distance distribution
    const distanceDistribution = await FeeStructure.aggregate([
      {
        $group: {
          _id: {
            range: {
              $switch: {
                branches: [
                  { case: { $lt: ['$distance', 5] }, then: '0-5 km' },
                  { case: { $lt: ['$distance', 10] }, then: '5-10 km' },
                  { case: { $lt: ['$distance', 15] }, then: '10-15 km' },
                  { case: { $lt: ['$distance', 20] }, then: '15-20 km' }
                ],
                default: '20+ km'
              }
            }
          },
          count: { $sum: 1 },
          avgPrice: { $avg: '$pricing.monthly' }
        }
      },
      { $sort: { '_id.range': 1 } }
    ]);

    // Get pricing distribution
    const pricingDistribution = await FeeStructure.aggregate([
      {
        $group: {
          _id: {
            range: {
              $switch: {
                branches: [
                  { case: { $lt: ['$pricing.monthly', 500] }, then: '0-500' },
                  { case: { $lt: ['$pricing.monthly', 1000] }, then: '500-1000' },
                  { case: { $lt: ['$pricing.monthly', 1500] }, then: '1000-1500' },
                  { case: { $lt: ['$pricing.monthly', 2000] }, then: '1500-2000' }
                ],
                default: '2000+'
              }
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.range': 1 } }
    ]);

    res.json({
      routePerformance,
      feeStats: feeStats[0] || {},
      distanceDistribution,
      pricingDistribution
    });
  } catch (error) {
    console.error('Fee structure analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get route suggestions based on existing routes
router.get('/suggestions/routes', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const routes = await FeeStructure.find({ isActive: true })
      .select('routeName routeCode destination')
      .sort({ routeName: 1 });

    res.json(routes);
  } catch (error) {
    console.error('Route suggestions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
