const express = require('express');
const { getWaterData, createWaterData } = require('../controllers/waterController');

const router = express.Router();

// Note: Protection middleware should be added here
router.get('/', getWaterData);
router.post('/', createWaterData);

module.exports = router;
