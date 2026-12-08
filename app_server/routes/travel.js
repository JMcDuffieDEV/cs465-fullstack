var express = require('express');
var router = express.Router();
var controller = require('../controllers/travel');

// Open the travel page.
router.get('/', controller.travel);

module.exports = router;
