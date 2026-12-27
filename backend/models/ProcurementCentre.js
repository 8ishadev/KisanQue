const mongoose = require('mongoose');

const procurementCentreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Centre name is required'],
      trim: true,
      minlength: [2, 'Centre name must be at least 2 characters'],
      maxlength: [120, 'Centre name cannot exceed 120 characters'],
    },
    code: {
      type: String,
      required: [true, 'Centre code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [20, 'Centre code cannot exceed 20 characters'],
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      maxlength: [80, 'District cannot exceed 80 characters'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: [80, 'State cannot exceed 80 characters'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters'],
    },
    supportedCrops: {
      type: [String],
      default: [],
      set: (crops) =>
        Array.isArray(crops)
          ? [...new Set(crops.map((c) => String(c).trim()).filter(Boolean))]
          : [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ProcurementCentre = mongoose.model('ProcurementCentre', procurementCentreSchema);

module.exports = { ProcurementCentre };
