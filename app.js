var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var hbs = require('hbs');

// Connect to MongoDB and register the Trip model.
require('./app_server/models/db');

var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var travelRouter = require('./app_server/routes/travel');
var roomsRouter = require('./app_server/routes/rooms');
var mealsRouter = require('./app_server/routes/meals');
var apiRouter = require('./app_server/routes/api');

var app = express();

// Set up Handlebars as the view engine.
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'hbs');
app.set('view options', { layout: 'layouts/layout' });

// Register the header and footer partials.
hbs.registerPartials(path.join(__dirname, 'app_server', 'views', 'partials'));

// Add an "eq" helper so the header and footer can highlight the current page.
hbs.registerHelper('eq', function(a, b) {
  return a === b;
});

// Add a "formatDate" helper so a trip start date reads like "March 15, 2026".
hbs.registerHelper('formatDate', function(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
});

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/travel', travelRouter);
app.use('/rooms', roomsRouter);
app.use('/meals', mealsRouter);
app.use('/api', apiRouter);

// Send any unknown URL to the error handler as a 404.
app.use(function(req, res, next) {
  next(createError(404));
});

// Show the error page for any error.
app.use(function(err, req, res, next) {
  // Only show the full error details in development.
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // Render the error page with the right status code.
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
