var express = require('express');
var router = express.Router();
var controller = require('../controllers/rooms');

// Open the rooms page.
router.get('/', controller.rooms);

module.exports = router;
