// Render each main page. The "page" value tells the menu which link to highlight.

function index(req, res) {
  res.render('index', { title: 'Home', page: 'index' });
}

function news(req, res) {
  res.render('news', { title: 'News', page: 'news' });
}

function about(req, res) {
  res.render('about', { title: 'About', page: 'about' });
}

function contact(req, res) {
  res.render('contact', { title: 'Contact', page: 'contact' });
}

module.exports = {
  index: index,
  news: news,
  about: about,
  contact: contact
};
