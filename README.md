# Travlr Getaways

My CS 465 full stack project. Customers browse trips on an Express and Handlebars site, and administrators manage them in an Angular app. The data lives in MongoDB.

## Setup
1. Install MongoDB and start it. The app connects to `mongodb://127.0.0.1/travlr`. To use another host, set `DB_HOST`.
2. `npm install`
3. Copy `.env.example` to `.env` and give `JWT_SECRET` a long random value. The file shows how to make one. The server won't start without it.
4. `npm run seed` to load the sample trips. This replaces any trips already in the database.
5. `npm start` and open http://localhost:3000/travel

## Database files (`app_api/models`)
- `db.js` - Mongoose connection, connection events and graceful shutdown
- `travlr.js` - trip schema with validation (`code` unique, price and image format checks)
- `seed.js` - loads `data/trips.json` into MongoDB
- `verify.js` - confirms the data in MongoDB matches `trips.json` and prints it as JSON
- `validate.test.js` - confirms the schema rejects bad data
- `user.js` - user schema; stores a salted PBKDF2 hash, never the password

`npm test` checks the trip rules, reloads the sample trips and makes sure they saved correctly.
`npm run test:security` tests sign-up, login, search and the protected endpoints. It cleans up after itself.
`npm run test:booking` tests booking and the itinerary, through both the API and the web pages.

## Customer site
On `/travel` you can search by location and highest price. Each trip also has its own page at `/travel/:tripCode`. Customers can sign up, log in, book an upcoming trip for 1 to 10 people, and see or cancel their bookings on `/reservations`. There's no payment step, and trips whose start date has passed can't be booked.

## REST API (`app_api`)
The `/travel` page gets its trips from this API.

- `GET /api/trips` - all trips, sorted by start date. Optional search: `?location=` (name or resort) and `?maxPrice=` (per person)
- `GET /api/trips/:tripCode` - a one-item array with the matching trip (404 if the code doesn't exist)
- `POST /api/register` - `name`, `email`, `password` (8+ characters); returns a token (201; 400, 409 if the email is taken)
- `POST /api/login` - `email`, `password`; returns a token (200; 400, 401)
- `POST /api/trips` - add a trip (201; 400 for bad data, 409 for a duplicate code)
- `PUT /api/trips/:tripCode` - update a trip (200; 400 or 404 on failure)
- `DELETE /api/trips/:tripCode` - delete a trip (204; 404 if the code doesn't exist)

- `GET /api/bookings` - your own bookings, soonest first (200; 401)
- `POST /api/bookings` - `tripCode`, `travelers` (201; 400, 401, 404, 409 if already booked)
- `DELETE /api/bookings/:bookingId` - cancel one of your bookings (204; 401, 404)

Anyone can read trips. To add, change or delete one, send an administrator's token in the `Authorization: Bearer <token>` header. Without a valid token you get a 401, and a customer account gets a 403. Tokens last one hour.

New accounts are always customers. To make someone an administrator, run `npm run make-admin -- their@email` on the server and have them log in again.

## Admin SPA (`app_admin`)
Angular app for listing, adding, editing and deleting trips.

1. Start the Express server (`npm start`)
2. In `app_admin`: `npm install`, then `npm start` and open http://localhost:4200
3. Create an account once with `POST /api/register` (for example from Postman), make it an administrator with `npm run make-admin -- their@email`, then choose Log In

You'll only see the Add, Edit and Delete buttons while logged in. Run `npm test` inside `app_admin` to test the screens and login.
