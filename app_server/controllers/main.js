// Show the main pages. The "page" value tells the menu what to highlight.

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

// Messages aren't delivered yet, so say so instead of pretending they were sent.
function sendMessage(req, res) {
  res.render('contact', {
    title: 'Contact', page: 'contact',
    notice: 'Online messages are not available yet. Please call 1-800-999-9999.'
  });
}

module.exports = {
  index: index,
  news: news,
  about: about,
  contact: contact,
  sendMessage: sendMessage
};
