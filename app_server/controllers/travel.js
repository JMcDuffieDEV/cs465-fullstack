// Renders the travel page. "page" tells the menu which link to highlight.
function travel(req, res) {
  res.render('travel', { title: 'Travel', page: 'travel' });
}

module.exports = {
  travel: travel
};
