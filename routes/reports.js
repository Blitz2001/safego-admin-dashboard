const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const FeeStructure = require('../models/FeeStructure');

// Get financial report
router.get('/financial', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, route, status, paymentMethod } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    
    if (route) filter.route = route;
    if (status) filter.status = status;
    if (paymentMethod) filter.paymentMethod = paymentMethod;

    // Get basic financial summary
    const financialSummary = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$amount', 0] } },
          totalTransactions: { $sum: 1 },
          completedTransactions: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          pendingTransactions: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          failedTransactions: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          cancelledTransactions: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
          avgTransactionAmount: { $avg: '$amount' }
        }
      }
    ]);

    // Get monthly breakdown
    const monthlyBreakdown = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$amount', 0] } },
          transactions: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Get status distribution
    const statusDistribution = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Get payment method distribution
    const paymentMethodDistribution = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Get route performance
    const routePerformance = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$route',
          revenue: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$amount', 0] } },
          transactions: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          avgAmount: { $avg: '$amount' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    // Get top performing parents
    const topParents = await Transaction.aggregate([
      { $match: { ...filter, status: 'completed' } },
      {
        $group: {
          _id: '$parentId',
          totalAmount: { $sum: '$amount' },
          transactionCount: { $sum: 1 }
        }
      },
      { $sort: { totalAmount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'parent'
        }
      },
      { $unwind: '$parent' },
      {
        $project: {
          parentName: { $concat: ['$parent.firstName', ' ', '$parent.lastName'] },
          parentEmail: '$parent.email',
          totalAmount: 1,
          transactionCount: 1
        }
      }
    ]);

    res.json({
      summary: financialSummary[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        completedTransactions: 0,
        pendingTransactions: 0,
        failedTransactions: 0,
        cancelledTransactions: 0,
        avgTransactionAmount: 0
      },
      monthlyBreakdown,
      statusDistribution,
      paymentMethodDistribution,
      routePerformance,
      topParents
    });
  } catch (error) {
    console.error('Financial report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get revenue analytics
router.get('/revenue', authenticateToken, requireAdmin, async (req, res) => {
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

    // Daily revenue trend
    const dailyRevenue = await Transaction.aggregate([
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
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Revenue by route
    const revenueByRoute = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: '$route',
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    // Revenue growth rate
    const currentPeriod = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const previousPeriodStart = new Date(startDate);
    previousPeriodStart.setMonth(previousPeriodStart.getMonth() - 1);
    
    const previousPeriod = await Transaction.aggregate([
      { 
        $match: { 
          status: 'completed',
          createdAt: { $gte: previousPeriodStart, $lt: startDate }
        } 
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const currentRevenue = currentPeriod[0]?.total || 0;
    const previousRevenue = previousPeriod[0]?.total || 0;
    const growthRate = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    res.json({
      dailyRevenue,
      revenueByRoute,
      currentRevenue,
      previousRevenue,
      growthRate: Math.round(growthRate * 100) / 100
    });
  } catch (error) {
    console.error('Revenue analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get transaction analytics
router.get('/transactions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    let startDate = new Date();
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }

    // Transaction volume trend
    const transactionTrend = await Transaction.aggregate([
      { 
        $match: { 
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
          count: { $sum: 1 },
          revenue: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$amount', 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Transaction success rate
    const successRate = await Transaction.aggregate([
      { 
        $match: { 
          createdAt: { $gte: startDate }
        } 
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } }
        }
      }
    ]);

    // Average transaction amount trend
    const avgAmountTrend = await Transaction.aggregate([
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
            month: { $month: '$createdAt' }
          },
          avgAmount: { $avg: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      transactionTrend,
      successRate: successRate[0] || { total: 0, completed: 0, pending: 0, failed: 0 },
      avgAmountTrend
    });
  } catch (error) {
    console.error('Transaction analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get export data for reports
router.get('/export', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, route, status, format = 'json' } = req.query;
    
    const filter = {};
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    
    if (route) filter.route = route;
    if (status) filter.status = status;

    const transactions = await Transaction.find(filter)
      .populate('parentId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      // Convert to CSV format
      const csvData = transactions.map(t => ({
        'Receipt Number': t.receiptNumber,
        'Student Name': t.studentName,
        'Parent Name': t.parentId ? `${t.parentId.firstName} ${t.parentId.lastName}` : '',
        'Parent Email': t.parentId ? t.parentId.email : '',
        'Amount': t.amount,
        'Status': t.status,
        'Route': t.route,
        'Payment Method': t.paymentMethod,
        'Description': t.description,
        'Date': t.createdAt.toISOString().split('T')[0]
      }));

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
      
      // Convert to CSV string
      const csvString = [
        Object.keys(csvData[0]).join(','),
        ...csvData.map(row => Object.values(row).join(','))
      ].join('\n');
      
      res.send(csvString);
    } else {
      res.json(transactions);
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
