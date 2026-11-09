/* GET rooms view */
const rooms = (req, res) => {
  res.render('rooms', { title: 'Rooms', page: 'rooms' });
};

module.exports = {
  rooms
};
