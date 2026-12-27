const mongoose = require('mongoose');

const QUEUE_STATUSES = [
  'booked',
  'checked_in',
  'in_queue',
  'called',
  'completed',
  'cancelled',
];

const bookingSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
    },
    centre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProcurementCentre',
      required: [true, 'Procurement centre reference is required'],
    },
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',
      required: [true, 'Slot reference is required'],
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
      maxlength: [80, 'Crop name cannot exceed 80 characters'],
    },
    expectedQuantityKg: {
      type: Number,
      required: [true, 'Expected quantity in kg is required'],
      min: [1, 'Expected quantity must be at least 1 kg'],
    },
    tokenNumber: {
      type: String,
      required: [true, 'Token number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    qrCodeData: {
      type: String,
      required: [true, 'QR code data is required'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    queuePosition: {
      type: Number,
      default: null,
    },
    queueStatus: {
      type: String,
      enum: {
        values: QUEUE_STATUSES,
        message: 'Invalid queue status',
      },
      default: 'booked',
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ centre: 1, createdAt: -1 });
bookingSchema.index({ farmer: 1, createdAt: -1 });
bookingSchema.index(
  { farmer: 1, slot: 1 },
  {
    unique: true,
    partialFilterExpression: { queueStatus: { $ne: 'cancelled' } },
  }
);

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = { Booking, QUEUE_STATUSES };
