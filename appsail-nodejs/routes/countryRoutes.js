const express = require('express');
const countryController = require('../controllers/countryController');

const router = express.Router();

router.get('/country', countryController.getCountries);

router.get('/state/:countryCode', countryController.getStates);

router.get('/city/:countryCode/:regionCode', countryController.getCities);



module.exports = router;