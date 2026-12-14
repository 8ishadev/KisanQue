const express = require('express');
const { getDbStatus } = require('../config/db');

const router = express.Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'kisanque-backend',
    database: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
