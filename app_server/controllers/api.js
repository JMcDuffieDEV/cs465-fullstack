var Trip = require('../models/travlr');

// Return every trip as JSON.
async function tripsList(req, res) {
  try {
    var trips = await Trip.find({}).sort({ start: 1 }).lean();
    res.status(200).json(trips);
  } catch (err) {
    res.status(500).json({ message: 'Could not read trips', error: err.message });
  }
}

// Return one trip as JSON, or a 404 message if the trip code is unknown.
async function tripsFindByCode(req, res) {
  try {
    var trip = await Trip.findOne({ code: req.params.code }).lean();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found: ' + req.params.code });
    }
    res.status(200).json(trip);
  } catch (err) {
    res.status(500).json({ message: 'Could not read trip', error: err.message });
  }
}

module.exports = {
  tripsList: tripsList,
  tripsFindByCode: tripsFindByCode
};
