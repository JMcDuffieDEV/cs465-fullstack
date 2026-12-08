// Show the rooms page. The "page" value tells the menu what to highlight.
function rooms(req, res) {
  res.render('rooms', { title: 'Rooms', page: 'rooms' });
}

module.exports = {
  rooms: rooms
};
