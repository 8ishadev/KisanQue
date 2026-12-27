const ApiError = require('../utils/ApiError');
const { ProcurementCentre } = require('../models/ProcurementCentre');

const normalizeCrops = (supportedCrops) => {
  if (Array.isArray(supportedCrops)) {
    return [...new Set(supportedCrops.map((c) => String(c).trim()).filter(Boolean))];
  }
  if (typeof supportedCrops === 'string') {
    return [
      ...new Set(
        supportedCrops
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
      ),
    ];
  }
  return [];
};

const listCentres = async ({ includeInactive = false, district, crop, search } = {}) => {
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
  }

  if (district && district.trim()) {
    filter.district = { $regex: district.trim(), $options: 'i' };
  }

  if (crop && crop.trim()) {
    filter.supportedCrops = { $regex: crop.trim(), $options: 'i' };
  }

  if (search && search.trim()) {
    const q = search.trim();
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { code: { $regex: q, $options: 'i' } },
      { district: { $regex: q, $options: 'i' } },
      { supportedCrops: { $regex: q, $options: 'i' } },
    ];
  }

  return ProcurementCentre.find(filter).sort({ name: 1 });
};

const createCentre = async (payload, adminUserId) => {
  const code = payload.code.trim().toUpperCase();
  const existing = await ProcurementCentre.findOne({ code });
  if (existing) {
    throw new ApiError(409, `A procurement centre with code "${code}" already exists.`);
  }

  return ProcurementCentre.create({
    name: payload.name.trim(),
    code,
    district: payload.district.trim(),
    state: payload.state.trim(),
    address: payload.address.trim(),
    supportedCrops: normalizeCrops(payload.supportedCrops),
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
    createdBy: adminUserId || null,
  });
};

const updateCentre = async (centreId, payload) => {
  const centre = await ProcurementCentre.findById(centreId);
  if (!centre) {
    throw new ApiError(404, 'Procurement centre not found.');
  }

  if (payload.code !== undefined) {
    const nextCode = payload.code.trim().toUpperCase();
    if (nextCode !== centre.code) {
      const duplicate = await ProcurementCentre.findOne({ code: nextCode });
      if (duplicate) {
        throw new ApiError(409, `A procurement centre with code "${nextCode}" already exists.`);
      }
      centre.code = nextCode;
    }
  }

  const stringFields = ['name', 'district', 'state', 'address'];
  for (const field of stringFields) {
    if (payload[field] !== undefined) {
      centre[field] = payload[field].trim();
    }
  }

  if (payload.supportedCrops !== undefined) {
    centre.supportedCrops = normalizeCrops(payload.supportedCrops);
  }

  if (payload.isActive !== undefined) {
    centre.isActive = Boolean(payload.isActive);
  }

  await centre.save();
  return centre;
};

module.exports = { listCentres, createCentre, updateCentre, normalizeCrops };
