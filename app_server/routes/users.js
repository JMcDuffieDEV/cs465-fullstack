var express = require('express');
var router = express.Router();

// A placeholder that sends back a short text reply.
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

module.exports = router;
