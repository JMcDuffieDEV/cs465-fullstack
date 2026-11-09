/* GET home page */
const index = (req, res) => {
  res.render('index', { title: 'Home', page: 'index' });
};

/* GET news page */
const news = (req, res) => {
  res.render('news', { title: 'News', page: 'news' });
};

/* GET about page */
const about = (req, res) => {
  res.render('about', { title: 'About', page: 'about' });
};

/* GET contact page */
const contact = (req, res) => {
  res.render('contact', { title: 'Contact', page: 'contact' });
};

module.exports = {
  index,
  news,
  about,
  contact
};
