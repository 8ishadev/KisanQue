const ApiError = require('../utils/ApiError');
const { ProcurementCentre } = require('../models/ProcurementCentre');
const { Slot } = require('../models/Slot');

const assertTimeOrder = (startTime, endTime) => {
  if (startTime >= endTime) {
    throw new ApiError(400, 'End time must be later than start time.');
  }
};

const listSlots = async ({ centreId, date, openOnly = false } = {}) => {
  const filter = {};
  if (centreId) filter.centre = centreId;
  if (date) filter.date = date;
  if (openOnly) filter.isOpen = true;

  return Slot.find(filter)
    .populate('centre', 'name code district state address supportedCrops isActive')
    .sort({ date: 1, startTime: 1 });
};

const createSlot = async ({ centreId, date, startTime, endTime, maxCapacity, isOpen = true }) => {
  assertTimeOrder(startTime, endTime);

  const centre = await ProcurementCentre.findById(centreId);
  if (!centre) {
    throw new ApiError(404, 'Procurement centre not found.');
  }
  if (!centre.isActive) {
    throw new ApiError(400, 'Cannot create a slot for an inactive procurement centre.');
  }

  const existing = await Slot.findOne({ centre: centreId, date, startTime, endTime });
  if (existing) {
    throw new ApiError(409, 'A slot with this centre, date, and time range already exists.');
  }

  const slot = await Slot.create({
    centre: centreId,
    date,
    startTime,
    endTime,
    maxCapacity,
    isOpen: Boolean(isOpen),
  });

  return slot.populate('centre', 'name code district state address supportedCrops isActive');
};

const updateSlot = async (slotId, payload) => {
  const slot = await Slot.findById(slotId);
  if (!slot) {
    throw new ApiError(404, 'Slot not found.');
  }

  const nextStart = payload.startTime !== undefined ? payload.startTime : slot.startTime;
  const nextEnd = payload.endTime !== undefined ? payload.endTime : slot.endTime;
  assertTimeOrder(nextStart, nextEnd);

  if (payload.maxCapacity !== undefined) {
    if (payload.maxCapacity < slot.bookedCount) {
      throw new ApiError(
        400,
        `Maximum capacity cannot be lower than current booked count (${slot.bookedCount}).`
      );
    }
    slot.maxCapacity = payload.maxCapacity;
  }

  if (payload.date !== undefined) slot.date = payload.date;
  if (payload.startTime !== undefined) slot.startTime = payload.startTime;
  if (payload.endTime !== undefined) slot.endTime = payload.endTime;
  if (payload.isOpen !== undefined) slot.isOpen = Boolean(payload.isOpen);

  await slot.save();
  return slot.populate('centre', 'name code district state address supportedCrops isActive');
};

module.exports = { listSlots, createSlot, updateSlot };
