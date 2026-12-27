const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    centre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProcurementCentre',
      required: [true, 'Procurement centre is required'],
    },
    date: {
      type: String,
      required: [true, 'Slot date is required'],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
      match: [/^\d{2}:\d{2}$/, 'Start time must be in HH:mm format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
      match: [/^\d{2}:\d{2}$/, 'End time must be in HH:mm format'],
    },
    maxCapacity: {
      type: Number,
      required: [true, 'Maximum capacity is required'],
      min: [1, 'Maximum capacity must be at least 1'],
    },
    bookedCount: {
      type: Number,
      default: 0,
      min: [0, 'Booked count cannot be negative'],
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

slotSchema.index({ centre: 1, date: 1, startTime: 1, endTime: 1 }, { unique: true });

slotSchema.virtual('remainingCapacity').get(function getRemainingCapacity() {
  return Math.max(0, (this.maxCapacity || 0) - (this.bookedCount || 0));
});

const Slot = mongoose.model('Slot', slotSchema);

module.exports = { Slot };
