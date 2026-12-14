// Read settings such as JWT_SECRET from the .env file.
require('dotenv').config({ quiet: true });
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
}

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var hbs = require('hbs');
var passport = require('passport');

// Connect to the database and set up the Trip model.
require('./app_api/models/db');

// Set up email and password login.
require('./app_api/config/passport');

var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var travelRouter = require('./app_server/routes/travel');
var roomsRouter = require('./app_server/routes/rooms');
var mealsRouter = require('./app_server/routes/meals');
var apiRouter = require('./app_api/routes/index');
var accountRouter = require('./app_server/routes/account');
var { readSession } = require('./app_server/session');

var app = express();

// Tell Express to build our pages with Handlebars.
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'hbs');
app.set('view options', { layout: 'layouts/layout' });

// Load the header and footer that the pages share.
hbs.registerPartials(path.join(__dirname, 'app_server', 'views', 'partials'));

// This helper checks which page we're on, so the menu can highlight it.
hbs.registerHelper('eq', function(a, b) {
  return a === b;
});

// This helper turns a start date into easy reading, like "March 15, 2026".
hbs.registerHelper('formatDate', function(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
});

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(passport.initialize());

// Let the Angular admin site (on port 4200) call the API.
app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:4200');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  next();
});

// Check for a logged-in customer before drawing any page.
app.use(readSession);

app.use('/', indexRouter);
app.use('/', accountRouter);
app.use('/users', usersRouter);
app.use('/travel', travelRouter);
app.use('/rooms', roomsRouter);
app.use('/meals', mealsRouter);
app.use('/api', apiRouter);

// If no route matches the address, treat it as a "page not found" error.
app.use(function(req, res, next) {
  next(createError(404));
});

// When something goes wrong, show the error page.
app.use(function(err, req, res, next) {
  // Show the technical details only while we're developing.
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // Send the matching status code along with the error page.
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
