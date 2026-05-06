const City = require('../models/City');

// @desc    Get all cities
// @route   GET /api/cities
// @access  Private
exports.getCities = async (req, res) => {
  try {
    const cities = await City.find();
    res.status(200).json({ success: true, count: cities.length, data: cities });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update city status
// @route   PUT /api/cities/:id
// @access  Private
exports.updateCity = async (req, res) => {
  try {
    const city = await City.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!city) {
      return res.status(404).json({ success: false, error: 'City not found' });
    }

    res.status(200).json({ success: true, data: city });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Add city
// @route   POST /api/cities
// @access  Private
exports.addCity = async (req, res) => {
  try {
    const city = await City.create(req.body);
    res.status(201).json({ success: true, data: city });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
