// Renders the meals page. "page" tells the menu which link to highlight.
function meals(req, res) {
  res.render('meals', { title: 'Meals', page: 'meals' });
}

module.exports = {
  meals: meals
};
