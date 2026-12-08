const mongoose = require('mongoose');

// This describes what each trip must look like. We index the code and name to
// speed up searches, and save the start date as a real date.
const tripSchema = new mongoose.Schema({
    // A code looks like GALR210315: 4 capital letters and 6 digits. No two trips can share one.
    code: {
        type: String, required: true, index: true, unique: true, trim: true,
        match: [/^[A-Z]{4}\d{6}$/, 'code must be 4 capital letters followed by 6 digits']
    },
    name: { type: String, required: true, index: true, trim: true },
    length: { type: String, required: true, trim: true },
    start: { type: Date, required: true },
    resort: { type: String, required: true, trim: true },
    // The guide stores the price as text, so we check that it looks like 799.00.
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
