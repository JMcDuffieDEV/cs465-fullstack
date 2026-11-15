var fs = require('fs');
var path = require('path');

// Renders the travel page using the trips from data/trips.json.
// Reading the file on each request is a development shortcut (see guide).
function travel(req, res) {
  var trips = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'trips.json'), 'utf8')
  );
  res.render('travel', { title: 'Travel', page: 'travel', trips: trips });
}

module.exports = {
  travel: travel
};
