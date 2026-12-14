var express = require('express');
var router = express.Router();
var controller = require('../controllers/travel');

// Open the travel page.
router.get('/', controller.travel);

// Open one trip.
router.get('/:tripCode', controller.tripDetails);

module.exports = router;
