var express = require('express');
var router = express.Router();
var controller = require('../controllers/meals');

// show the meals page
router.get('/', controller.meals);

module.exports = router;
