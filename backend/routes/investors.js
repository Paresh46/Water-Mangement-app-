const express = require('express');
const { 
  getInvestors, 
  getInvestor,
  createInvestor, 
  updateInvestor,
  deleteInvestor
} = require('../controllers/investorController');

const router = express.Router();

router.route('/').get(getInvestors).post(createInvestor);
router.route('/:id').get(getInvestor).put(updateInvestor).delete(deleteInvestor);

module.exports = router;
