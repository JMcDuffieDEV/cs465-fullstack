const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');

// This address gives the full list of trips.
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(tripsController.tripsAddTrip);

// Adding a trip code to the address gives just that trip.
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(tripsController.tripsUpdateTrip)
    .delete(tripsController.tripsDeleteTrip);

module.exports = router;
