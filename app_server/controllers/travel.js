var Trip = require('../models/travlr');

// Loads the trips from MongoDB through the Mongoose Trip model and sends
// them to the travel view.
async function travel(req, res, next) {
  try {
    var trips = await Trip.find({}).lean();
    res.render('travel', { title: 'Travel', page: 'travel', trips: trips });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  travel: travel
};
