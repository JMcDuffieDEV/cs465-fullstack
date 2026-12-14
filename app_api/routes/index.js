const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const authenticateJWT = require('../config/auth');

// Creating an account and logging in are how you get a token, so they are open.
router.route('/register').post(authController.register);
router.route('/login').post(authController.login);

// This address gives the full list of trips. Anyone can read, but changing
// data needs a valid token.
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(authenticateJWT, tripsController.tripsAddTrip);

// Adding a trip code to the address gives just that trip.
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, tripsController.tripsDeleteTrip);

module.exports = router;
