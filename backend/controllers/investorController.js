const Investor = require('../models/Investor');

// @desc    Get all investors
// @route   GET /api/investors
// @access  Private
exports.getInvestors = async (req, res) => {
  try {
    const data = await Investor.find().sort({ date: -1 });
    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Get single investor
// @route   GET /api/investors/:id
// @access  Private
exports.getInvestor = async (req, res) => {
  try {
    const investor = await Investor.findById(req.params.id);
    if (!investor) {
      return res.status(404).json({ success: false, error: 'Investor not found' });
    }
    res.status(200).json({ success: true, data: investor });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Create investor record
// @route   POST /api/investors
// @access  Private
exports.createInvestor = async (req, res) => {
  try {
    const data = await Investor.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Update investor record
// @route   PUT /api/investors/:id
// @access  Private
exports.updateInvestor = async (req, res) => {
  try {
    const investor = await Investor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!investor) {
      return res.status(404).json({ success: false, error: 'Investor not found' });
    }
    res.status(200).json({ success: true, data: investor });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// @desc    Delete investor record
// @route   DELETE /api/investors/:id
// @access  Private
exports.deleteInvestor = async (req, res) => {
  try {
    const investor = await Investor.findByIdAndDelete(req.params.id);
    if (!investor) {
      return res.status(404).json({ success: false, error: 'Investor not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
