# Travlr Getaways

Express + Handlebars site for the CS 465 full stack project, backed by MongoDB through Mongoose.

## Setup
1. Install and start MongoDB locally (default `mongodb://127.0.0.1/travlr`; set `DB_HOST` to override the host).
2. `npm install`
3. `npm run seed` - empties the `trips` collection and loads `data/trips.json`
4. `npm start` and open http://localhost:3000/travel

## Database files (`app_api/models`)
- `db.js` - Mongoose connection, connection events and graceful shutdown
- `travlr.js` - trip schema with validation (`code` unique, price and image format checks)
- `seed.js` - loads `data/trips.json` into MongoDB
- `verify.js` - confirms the data in MongoDB matches `trips.json` and prints it as JSON
- `validate.test.js` - confirms the schema rejects bad data

`npm test` runs validation, reseeds, then verifies.

## REST API (`app_api`)
The `/travel` page gets its trips from this API.

- `GET /api/trips` - all trips, sorted by start date
- `GET /api/trips/:tripCode` - a one-item array with the matching trip (404 if the code doesn't exist)
