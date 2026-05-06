const WaterData = require('../models/WaterData');

// @desc    Get all water data
// @route   GET /api/water-data
// @access  Private
exports.getWaterData = async (req, res) => {
  try {
    const data = await WaterData.find();
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Create water data record
// @route   POST /api/water-data
// @access  Private
exports.createWaterData = async (req, res) => {
  try {
    const data = await WaterData.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
