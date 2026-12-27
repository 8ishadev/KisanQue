const asyncHandler = require('../utils/asyncHandler');
const centreService = require('../services/centreService');

const getCentres = asyncHandler(async (req, res) => {
  const canViewInactive = ['admin', 'officer'].includes(req.user.role);
  const includeInactive = canViewInactive && req.query.includeInactive === 'true';

  const centres = await centreService.listCentres({
    includeInactive,
    district: req.query.district,
    crop: req.query.crop,
    search: req.query.search,
  });

  res.status(200).json({
    success: true,
    count: centres.length,
    data: { centres },
  });
});

const createCentre = asyncHandler(async (req, res) => {
  const centre = await centreService.createCentre(req.body, req.user._id);

  res.status(201).json({
    success: true,
    message: 'Procurement centre created successfully.',
    data: { centre },
  });
});

const updateCentre = asyncHandler(async (req, res) => {
  const centre = await centreService.updateCentre(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Procurement centre updated successfully.',
    data: { centre },
  });
});

module.exports = { getCentres, createCentre, updateCentre };
