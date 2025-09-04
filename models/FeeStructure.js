const mongoose = require('mongoose');

const feeStructureSchema = new mongoose.Schema({
  routeName: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  routeCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  distance: {
    type: Number,
    required: true,
    min: 0
  },
  distanceUnit: {
    type: String,
    default: 'km'
  },
  destination: {
    type: String,
    required: true,
    trim: true
  },
  pricing: {
    monthly: {
      type: Number,
      required: true,
      min: 0
    },
    yearly: {
      type: Number,
      required: true,
      min: 0
    },
    oneTime: {
      type: Number,
      min: 0
    }
  },
  discount: {
    yearlyDiscount: {
      type: Number,
      default: 16.7,
      min: 0,
      max: 100
    },
    monthlyDiscount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  yearlySavings: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    trim: true
  },
  // Additional route details
  pickupPoints: [{
    location: String,
    time: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  }],
  dropoffPoints: [{
    location: String,
    time: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  }],
  estimatedDuration: {
    type: Number, // in minutes
    min: 0
  },
  capacity: {
    type: Number,
    default: 50,
    min: 1
  },
  // Schedule
  schedule: {
    monday: {
      enabled: { type: Boolean, default: true },
      pickupTime: String,
      dropoffTime: String
    },
    tuesday: {
      enabled: { type: Boolean, default: true },
      pickupTime: String,
      dropoffTime: String
    },
    wednesday: {
      enabled: { type: Boolean, default: true },
      pickupTime: String,
      dropoffTime: String
    },
    thursday: {
      enabled: { type: Boolean, default: true },
      pickupTime: String,
      dropoffTime: String
    },
    friday: {
      enabled: { type: Boolean, default: true },
      pickupTime: String,
      dropoffTime: String
    },
    saturday: {
      enabled: { type: Boolean, default: false },
      pickupTime: String,
      dropoffTime: String
    },
    sunday: {
      enabled: { type: Boolean, default: false },
      pickupTime: String,
      dropoffTime: String
    }
  }
}, {
  timestamps: true
});

// Calculate yearly savings before saving
feeStructureSchema.pre('save', function(next) {
  if (this.pricing.monthly && this.pricing.yearly) {
    const monthlyTotal = this.pricing.monthly * 12;
    this.yearlySavings = monthlyTotal - this.pricing.yearly;
  }
  next();
});

// Index for better query performance
feeStructureSchema.index({ routeName: 1 });
feeStructureSchema.index({ isActive: 1 });
feeStructureSchema.index({ distance: 1 });

module.exports = mongoose.model('FeeStructure', feeStructureSchema);
