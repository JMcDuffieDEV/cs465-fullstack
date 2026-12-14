const mongoose = require('mongoose');

// One customer's reservation on one trip. We copy the trip details at the time of
// booking, so the price stays what the customer agreed to and the booking still
// makes sense if the trip is later removed.
const bookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    tripCode: { type: String, required: true },
    name: { type: String, required: true },
    resort: { type: String, required: true },
    start: { type: Date, required: true },
    length: { type: String, required: true },
    perPerson: { type: String, required: true },
    travelers: {
        type: Number, required: true, min: 1, max: 10,
        validate: { validator: Number.isInteger, message: 'travelers must be a whole number' }
    }
}, { timestamps: true });

// A customer can only book the same trip once.
bookingSchema.index({ user: 1, tripCode: 1 }, { unique: true });

const Booking = mongoose.model('bookings', bookingSchema);
module.exports = Booking;
