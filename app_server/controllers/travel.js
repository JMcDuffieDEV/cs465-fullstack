/* GET travel view */
const travel = (req, res) => {
  res.render('travel', { title: 'Travel', page: 'travel' });
};

module.exports = {
  travel
};
