var fs = require('fs');
var path = require('path');

// Loads the trips from data/trips.json and sends them to the travel view.
// Reading the file on every request is fine for now, but once the database
// is hooked up in a later module this can go away.
function travel(req, res) {
  var file = path.join(__dirname, '..', '..', 'data', 'trips.json');
  var trips = JSON.parse(fs.readFileSync(file, 'utf8'));

  res.render('travel', { title: 'Travel', page: 'travel', trips: trips });
}

module.exports = {
  travel: travel
};
