var express = require('express');
var router = express.Router();
var controller = require('../controllers/travel');

// show the travel page
router.get('/', controller.travel);

module.exports = router;
