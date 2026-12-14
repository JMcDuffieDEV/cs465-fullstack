var express = require('express');
var router = express.Router();
var controller = require('../controllers/main');

// Connect each main page address to its page.
router.get('/', controller.index);
router.get('/news', controller.news);
router.get('/about', controller.about);
router.get('/contact', controller.contact);
router.post('/contact', controller.sendMessage);

module.exports = router;
