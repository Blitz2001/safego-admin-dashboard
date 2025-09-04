const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  vehicleType: {
    type: String,
    enum: ['school_bus', 'minibus', 'van'],
    default: 'school_bus'
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  make: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: Number,
    required: true,
    min: 1990,
    max: new Date().getFullYear() + 1
  },
  licensePlate: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  color: {
    type: String,
    trim: true
  },
  fuelType: {
    type: String,
    enum: ['petrol', 'diesel', 'electric', 'hybrid'],
    default: 'diesel'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  currentDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedRoute: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeeStructure'
  },
  // Vehicle health and maintenance
  lastMaintenance: {
    type: Date
  },
  nextMaintenance: {
    type: Date
  },
  mileage: {
    type: Number,
    default: 0,
    min: 0
  },
  fuelLevel: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  // Safety equipment
  safetyEquipment: {
    firstAidKit: { type: Boolean, default: true },
    fireExtinguisher: { type: Boolean, default: true },
    emergencyExit: { type: Boolean, default: true },
    seatBelts: { type: Boolean, default: true },
    gpsTracker: { type: Boolean, default: true }
  },
  // Insurance and registration
  insurance: {
    policyNumber: String,
    expiryDate: Date,
    provider: String
  },
  registration: {
    number: String,
    expiryDate: Date
  },
  // Current status
  status: {
    type: String,
    enum: ['available', 'in_use', 'maintenance', 'out_of_service'],
    default: 'available'
  },
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

// Index for better query performance
vehicleSchema.index({ vehicleNumber: 1 });
vehicleSchema.index({ licensePlate: 1 });
vehicleSchema.index({ status: 1 });
vehicleSchema.index({ currentDriver: 1 });
vehicleSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Vehicle', vehicleSchema);
