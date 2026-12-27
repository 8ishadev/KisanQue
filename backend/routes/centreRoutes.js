const express = require('express');
const centreController = require('../controllers/centreController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { createCentreValidation, updateCentreValidation } = require('../validators/centreValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', centreController.getCentres);
router.post('/', authorize('admin'), createCentreValidation, validateRequest, centreController.createCentre);
router.put('/:id', authorize('admin'), updateCentreValidation, validateRequest, centreController.updateCentre);

module.exports = router;
