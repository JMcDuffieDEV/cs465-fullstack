const mongoose = require('mongoose');

// Trip schema. Code and name are indexed for faster lookups, start is stored
// as an ISO date, and the collection is named "trips".
const tripSchema = new mongoose.Schema({
    // e.g. GALR210315: 4 letters + 6 digits (YYMMDD); unique so a trip can't be seeded twice
    code: {
        type: String, required: true, index: true, unique: true, trim: true,
        match: [/^[A-Z]{4}\d{6}$/, 'code must be 4 capital letters followed by 6 digits']
    },
    name: { type: String, required: true, index: true, trim: true },
    length: { type: String, required: true, trim: true },
    start: { type: Date, required: true },
    resort: { type: String, required: true, trim: true },
    // kept as a String to match the guide, but must look like a price, e.g. "799.00"
    perPerson: {
        type: String, required: true, trim: true,
        match: [/^\d+(\.\d{2})?$/, 'perPerson must be a price such as 799.00']
    },
    image: {
        type: String, required: true, trim: true,
        match: [/\.(jpe?g|png|gif|webp)$/i, 'image must be an image file name']
    },
    description: { type: String, required: true }
});

const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;
