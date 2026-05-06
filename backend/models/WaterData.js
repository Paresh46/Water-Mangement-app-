const mongoose = require('mongoose');

const WaterDataSchema = new mongoose.Schema({
  city: {
    type: String,
    required: [true, 'Please add a city name']
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active'
  },
  consumption: {
    type: Number,
    required: [true, 'Please add consumption value']
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('WaterData', WaterDataSchema);
