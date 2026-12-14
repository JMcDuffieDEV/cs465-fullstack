# Travlr Getaways

Express + Handlebars site for the CS 465 full stack project, backed by MongoDB through Mongoose.

## Setup
1. Install and start MongoDB locally (default `mongodb://127.0.0.1/travlr`; set `DB_HOST` to override the host).
2. `npm install`
3. Copy `.env.example` to `.env` and set `JWT_SECRET` to a long random string (the file explains how). The server will not start without it.
4. `npm run seed` - empties the `trips` collection and loads `data/trips.json`
5. `npm start` and open http://localhost:3000/travel

## Database files (`app_api/models`)
- `db.js` - Mongoose connection, connection events and graceful shutdown
- `travlr.js` - trip schema with validation (`code` unique, price and image format checks)
- `seed.js` - loads `data/trips.json` into MongoDB
- `verify.js` - confirms the data in MongoDB matches `trips.json` and prints it as JSON
- `validate.test.js` - confirms the schema rejects bad data
- `user.js` - user schema; stores a salted PBKDF2 hash, never the password

`npm test` runs validation, reseeds, then verifies.
`npm run test:security` checks registration, login and the protected endpoints with temporary mock data.

## Customer site
`/travel` searches trips by location and maximum price, and `/travel/:tripCode` shows one trip. Booking, payment and itineraries are not included.

## REST API (`app_api`)
The `/travel` page gets its trips from this API.

- `GET /api/trips` - all trips, sorted by start date. Optional search: `?location=` (name or resort) and `?maxPrice=` (per person)
- `GET /api/trips/:tripCode` - a one-item array with the matching trip (404 if the code doesn't exist)
- `POST /api/register` - `name`, `email`, `password` (8+ characters); returns a token (201; 400, 409 if the email is taken)
- `POST /api/login` - `email`, `password`; returns a token (200; 400, 401)
- `POST /api/trips` - add a trip (201; 400 for bad data, 409 for a duplicate code)
- `PUT /api/trips/:tripCode` - update a trip (200; 400 or 404 on failure)
- `DELETE /api/trips/:tripCode` - delete a trip (204; 404 if the code doesn't exist)

`POST`, `PUT` and `DELETE` on trips need an administrator's `Authorization: Bearer <token>` header. They answer 401 without a valid token and 403 for a customer account. Reading trips is public. Tokens expire after one hour.

`/api/register` always creates a customer account. To make someone an administrator, run `npm run make-admin -- their@email` on the server, then have them log in again.

## Admin SPA (`app_admin`)
Angular app for listing, adding, editing and deleting trips.

1. Start the Express server (`npm start`)
2. In `app_admin`: `npm install`, then `npm start` and open http://localhost:4200
3. Create an account once with `POST /api/register` (for example from Postman), make it an administrator with `npm run make-admin -- their@email`, then choose Log In

The Add, Edit and Delete controls appear only while logged in. `npm test` in `app_admin` runs the component and login tests.
