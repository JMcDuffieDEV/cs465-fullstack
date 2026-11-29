const Trip = require('../models/travlr');

// Return every trip as JSON, sorted by start date.
const tripsList = async (req, res) => {
    try {
        const trips = await Trip.find({}).sort({ start: 1 }).lean().exec();
        res.status(200).json(trips);
    } catch (err) {
        res.status(500).json({ message: 'Could not read trips', error: err.message });
    }
};

// Return the trip that matches the code as a JSON array with one item.
const tripsFindByCode = async (req, res) => {
    try {
        const trips = await Trip.find({ code: req.params.tripCode }).lean().exec();

        // Check the length because "find" returns an empty array when nothing matches.
        if (trips.length === 0) {
            return res.status(404).json({ message: `Trip not found: ${req.params.tripCode}` });
        }
        res.status(200).json(trips);
    } catch (err) {
        res.status(500).json({ message: 'Could not read trip', error: err.message });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode
};
