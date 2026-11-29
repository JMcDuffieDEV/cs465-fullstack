const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');

// Return the collection of all trips.
router
    .route('/trips')
    .get(tripsController.tripsList);

// Return a single trip that matches the trip code.
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode);

module.exports = router;
