const express = require('express');
const profileController = require('../controllers/profileController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { updateProfileValidation } = require('../validators/profileValidator');

const router = express.Router();

router.use(authenticate, authorize('farmer'));

router.get('/', profileController.getProfile);
router.put('/', updateProfileValidation, validateRequest, profileController.updateProfile);

module.exports = router;
