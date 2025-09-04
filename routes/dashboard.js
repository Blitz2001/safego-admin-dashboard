const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const FeeStructure = require('../models/FeeStructure');

// Get dashboard overview
router.get('/overview', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get total revenue
    const totalRevenue = await Transaction.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get active students (parents)
    const activeStudents = await User.countDocuments({ 
      role: 'parent', 
      isActive: true 
    });

    // Get pending payments
    const pendingPayments = await Transaction.countDocuments({ 
      status: 'pending' 
    });

    // Get this month's revenue
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const thisMonthRevenue = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get recent transactions
    const recentTransactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('parentId', 'firstName lastName');

    // Get monthly revenue for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: sixMonthsAgo }
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Get transaction status distribution
    const statusDistribution = await Transaction.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get top routes by revenue
    const topRoutes = await Transaction.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: '$route',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 5 }
    ]);

    // Get recent activities (transactions and user registrations)
    const recentActivities = await Promise.all([
      Transaction.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('parentId', 'firstName lastName'),
      User.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select('firstName lastName role createdAt')
    ]);

    res.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      activeStudents,
      pendingPayments,
      thisMonth: thisMonthRevenue[0]?.total || 0,
      recentTransactions,
      monthlyRevenue,
      statusDistribution,
      topRoutes,
      recentActivities: {
        transactions: recentActivities[0],
        users: recentActivities[1]
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard charts data
router.get('/charts', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { period = '6months' } = req.query;
    
    let startDate = new Date();
    switch (period) {
      case '1month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case '3months':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case '6months':
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      case '1year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 6);
    }

    // Revenue trend
    const revenueTrend = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Transaction status over time
    const statusOverTime = await Transaction.aggregate([
      { 
        $match: { 
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: {
            status: '$status',
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Route performance
    const routePerformance = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: '$route',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json({
      revenueTrend,
      statusOverTime,
      routePerformance
    });
  } catch (error) {
    console.error('Charts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
