var express = require('express');
var router = express.Router();
var controller = require('../controllers/api');

// Read-only JSON endpoints for the trips collection.
router.get('/trips', controller.tripsList);
router.get('/trips/:code', controller.tripsFindByCode);

module.exports = router;
