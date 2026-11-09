// Renders the rooms page. "page" tells the menu which link to highlight.
function rooms(req, res) {
  res.render('rooms', { title: 'Rooms', page: 'rooms' });
}

module.exports = {
  rooms: rooms
};
