var express = require('express');
var router = express.Router();
var controller = require('../controllers/account');

// Signing up and logging in.
router.route('/login').get(controller.loginForm).post(controller.login);
router.route('/register').get(controller.registerForm).post(controller.register);
router.get('/logout', controller.logout);

// Booking a trip and looking after the itinerary.
router.post('/travel/:tripCode/book', controller.book);
router.get('/reservations', controller.reservations);
router.post('/reservations/:bookingId/cancel', controller.cancel);

module.exports = router;
