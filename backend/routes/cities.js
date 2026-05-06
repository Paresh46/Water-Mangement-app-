const express = require('express');
const { getCities, updateCity, addCity } = require('../controllers/cityController');

const router = express.Router();

router.get('/', getCities);
router.post('/', addCity);
router.put('/:id', updateCity);

module.exports = router;
