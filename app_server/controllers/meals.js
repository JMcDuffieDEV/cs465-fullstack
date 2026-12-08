// Show the meals page. The "page" value tells the menu what to highlight.
function meals(req, res) {
  res.render('meals', { title: 'Meals', page: 'meals' });
}

module.exports = {
  meals: meals
};
