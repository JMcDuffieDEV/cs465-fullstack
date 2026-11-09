/* GET meals view */
const meals = (req, res) => {
  res.render('meals', { title: 'Meals', page: 'meals' });
};

module.exports = {
  meals
};
