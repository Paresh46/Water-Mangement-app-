const mongoose = require('mongoose');

const InvestorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add investor name']
  },
  city: {
    type: String,
    required: [true, 'Please add city name']
  },
  mobile: {
    type: String,
    required: [true, 'Please add mobile number']
  },
  vehicle: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Pending'],
    default: 'Active'
  },
  amount: {
    type: Number,
    default: 0
  },
  project: {
    type: String,
    default: ''
  },
  loginId: {
    type: String,
    unique: true,
    sparse: true
  },
  password: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Investor', InvestorSchema);
