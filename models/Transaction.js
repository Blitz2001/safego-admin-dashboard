const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: true,
    trim: true
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'bank_transfer', 'cash', 'online'],
    default: 'online'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  transactionType: {
    type: String,
    enum: ['monthly_fee', 'yearly_fee', 'one_time', 'refund', 'adjustment'],
    default: 'monthly_fee'
  },
  description: {
    type: String,
    trim: true
  },
  route: {
    type: String,
    trim: true
  },
  tripDate: {
    type: Date
  },
  receiptNumber: {
    type: String,
    unique: true
  },
  paymentGateway: {
    type: String,
    default: 'stripe'
  },
  gatewayTransactionId: {
    type: String
  },
  // For refunds
  originalTransactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },
  refundReason: {
    type: String
  },
  // Metadata
  metadata: {
    type: Map,
    of: String
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

// Generate receipt number before saving
transactionSchema.pre('save', function(next) {
  if (!this.receiptNumber) {
    this.receiptNumber = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
  next();
});

// Index for better query performance
transactionSchema.index({ studentName: 1, createdAt: -1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ parentId: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
