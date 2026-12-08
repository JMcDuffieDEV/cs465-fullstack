const Trip = require('../models/travlr');

// Send back all the trips, with the earliest start date first.
const tripsList = async (req, res) => {
    try {
        const trips = await Trip.find({}).sort({ start: 1 }).lean().exec();
        res.status(200).json(trips);
    } catch (err) {
        res.status(500).json({ message: 'Could not read trips', error: err.message });
    }
};

// Look up one trip by its code. The result is a list holding that one trip.
const tripsFindByCode = async (req, res) => {
    try {
        const trips = await Trip.find({ code: req.params.tripCode }).lean().exec();

        // An unknown code gives an empty list, so we count the results to catch it.
        if (trips.length === 0) {
            return res.status(404).json({ message: `Trip not found: ${req.params.tripCode}` });
        }
        res.status(200).json(trips);
    } catch (err) {
        res.status(500).json({ message: 'Could not read trip', error: err.message });
    }
};

// Only these fields may be set by a request.
const tripFields = ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description'];
const pickFields = (body) => Object.fromEntries(
    tripFields.filter(f => body && body[f] !== undefined).map(f => [f, body[f]])
);

// Turn a save error into the right status code and message.
const sendSaveError = (res, err) => {
    if (err.code === 11000) {
        return res.status(409).json({ message: 'A trip with that code already exists' });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Could not save trip', error: err.message });
};

// POST: add a new trip.
const tripsAddTrip = async (req, res) => {
    try {
        const trip = await Trip.create(pickFields(req.body));
        res.status(201).json(trip);
    } catch (err) {
        sendSaveError(res, err);
    }
};

// PUT: change the trip with this code, applying the same checks as a new trip.
const tripsUpdateTrip = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { code: req.params.tripCode },
            pickFields(req.body),
            { returnDocument: 'after', runValidators: true }
        ).exec();

        if (!trip) {
            return res.status(404).json({ message: `Trip not found: ${req.params.tripCode}` });
        }
        res.status(200).json(trip);
    } catch (err) {
        sendSaveError(res, err);
    }
};

// DELETE: remove the trip with this code.
const tripsDeleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findOneAndDelete({ code: req.params.tripCode }).exec();

        if (!trip) {
            return res.status(404).json({ message: `Trip not found: ${req.params.tripCode}` });
        }
        res.status(204).end();
    } catch (err) {
        res.status(500).json({ message: 'Could not delete trip', error: err.message });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};
