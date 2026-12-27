const express = require('express');
const slotController = require('../controllers/slotController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  listSlotsValidation,
  createSlotValidation,
  updateSlotValidation,
} = require('../validators/slotValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', listSlotsValidation, validateRequest, slotController.getSlots);
router.post('/', authorize('admin'), createSlotValidation, validateRequest, slotController.createSlot);
router.patch('/:id', authorize('admin'), updateSlotValidation, validateRequest, slotController.updateSlot);

module.exports = router;
