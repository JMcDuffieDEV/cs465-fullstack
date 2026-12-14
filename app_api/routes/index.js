const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const bookingsController = require('../controllers/bookings');
const { authenticateJWT, requireAdmin } = require('../config/auth');

const adminOnly = [authenticateJWT, requireAdmin];

// Anyone can register or log in, since that's how you get a token.
router.route('/register').post(authController.register);
router.route('/login').post(authController.login);

// This address gives the full list of trips. Anyone can read, but changing
// data needs an administrator's token.
router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(adminOnly, tripsController.tripsAddTrip);

// Adding a trip code to the address gives just that trip.
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(adminOnly, tripsController.tripsUpdateTrip)
    .delete(adminOnly, tripsController.tripsDeleteTrip);

// Bookings always belong to whoever owns the token.
router
    .route('/bookings')
    .get(authenticateJWT, bookingsController.bookingsList)
    .post(authenticateJWT, bookingsController.bookingsAdd);

router.delete('/bookings/:bookingId', authenticateJWT, bookingsController.bookingsCancel);

module.exports = router;
