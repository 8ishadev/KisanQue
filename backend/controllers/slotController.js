const asyncHandler = require('../utils/asyncHandler');
const slotService = require('../services/slotService');

const getSlots = asyncHandler(async (req, res) => {
  const slots = await slotService.listSlots({
    centreId: req.query.centreId,
    date: req.query.date,
    openOnly: req.query.openOnly === 'true',
  });

  res.status(200).json({
    success: true,
    count: slots.length,
    data: { slots },
  });
});

const createSlot = asyncHandler(async (req, res) => {
  const slot = await slotService.createSlot(req.body);

  res.status(201).json({
    success: true,
    message: 'Procurement slot created successfully.',
    data: { slot },
  });
});

const updateSlot = asyncHandler(async (req, res) => {
  const slot = await slotService.updateSlot(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Procurement slot updated successfully.',
    data: { slot },
  });
});

module.exports = { getSlots, createSlot, updateSlot };
