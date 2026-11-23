var express = require('express');
var router = express.Router();
var controller = require('../controllers/main');

// Show the main pages.
router.get('/', controller.index);
router.get('/news', controller.news);
router.get('/about', controller.about);
router.get('/contact', controller.contact);

module.exports = router;
