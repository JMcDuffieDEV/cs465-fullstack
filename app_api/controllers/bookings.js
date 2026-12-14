const mongoose = require('mongoose');
const Booking = require('../models/booking');
const Trip = require('../models/travlr');

// POST /api/bookings: reserve a trip for the signed-in user.
const bookingsAdd = async (req, res) => {
    const { tripCode, travelers } = req.body || {};
    const people = Number(travelers);

    if (typeof tripCode !== 'string' || !Number.isInteger(people) || people < 1 || people > 10) {
        return res.status(400).json({ message: 'Choose a trip and 1 to 10 travelers' });
    }

    try {
        const trip = await Trip.findOne({ code: tripCode }).lean().exec();
        if (!trip) {
            return res.status(404).json({ message: `Trip not found: ${tripCode}` });
        }
        if (trip.start <= new Date()) {
            return res.status(400).json({ message: 'This trip has already left' });
        }

        // The user comes from the token, never from the request body.
        const booking = await Booking.create({
            user: req.auth._id,
            tripCode: trip.code,
            name: trip.name,
            resort: trip.resort,
            start: trip.start,
            length: trip.length,
            perPerson: trip.perPerson,
            travelers: people
        });
        res.status(201).json(booking);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'You have already booked this trip' });
        }
        res.status(500).json({ message: 'Could not book the trip' });
    }
};

// GET /api/bookings: the signed-in user's itinerary, soonest trip first.
const bookingsList = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.auth._id }).lean().exec();
        const trips = await Trip.find({ code: { $in: bookings.map(b => b.tripCode) } }).lean().exec();

        const itinerary = bookings.map(booking => {
            // Show the latest dates and resort, but keep the price that was booked.
            const trip = trips.find(t => t.code === booking.tripCode);
            const { name, resort, start, length } = trip || booking;
            return {
                ...booking, name, resort, start, length,
                listed: Boolean(trip),
                total: (Number(booking.perPerson) * booking.travelers).toFixed(2)
            };
        });
        itinerary.sort((a, b) => a.start - b.start);
        res.status(200).json(itinerary);
    } catch (err) {
        res.status(500).json({ message: 'Could not read bookings' });
    }
};

// DELETE /api/bookings/:bookingId: cancel one of your own bookings.
const bookingsCancel = async (req, res) => {
    const { bookingId } = req.params;

    try {
        // Matching on the user as well means you can't cancel someone else's trip.
        const booking = mongoose.isValidObjectId(bookingId)
            && await Booking.findOneAndDelete({ _id: bookingId, user: req.auth._id }).exec();

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        res.status(204).end();
    } catch (err) {
        res.status(500).json({ message: 'Could not cancel the booking' });
    }
};

module.exports = { bookingsAdd, bookingsList, bookingsCancel };
