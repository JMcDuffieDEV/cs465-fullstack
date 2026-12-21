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

---

# Module Eight Journal

## Architecture

**Express HTML, JavaScript and the Angular SPA.** The customer site (`app_server`) is plain Express with Handlebars. When someone opens `/travel`, the server builds the whole page and sends finished HTML. That's easy to build and it loads fast, but every click means a new page load. The Angular admin app (`app_admin`) works differently. It loads once, then talks to the API and only redraws the part of the screen that changed. That's a better fit for adding, editing and deleting trips, where you don't want the page flashing every time. The downside is more setup: a build step, routing, services and a bigger first download. I used the simple approach where the pages mostly just show information, and the SPA where the admin has to work with the data.

**Why MongoDB?** The whole stack speaks JavaScript and JSON, and MongoDB stores documents that already look like JSON. A trip is one self-contained thing (code, name, resort, dates, price, description), so it fits in one document and I didn't need joins. It also meant I could change the shape of the data while building without writing migrations. Mongoose still gave me the structure I wanted, like the unique trip `code` and the price and image checks in `travlr.js`.

## Functionality

**JSON vs. JavaScript.** JavaScript is a programming language. JSON is just a text format for data, with no functions or logic, and the keys have to be in double quotes. JSON is what connects every part of this project. The trips live in MongoDB as JSON-like documents, the Express API sends them as JSON (`GET /api/trips`), and both the Handlebars pages and the Angular app read that JSON and show it. Going the other way, the Angular forms send JSON in a `POST` or `PUT` and the API saves it. Because every layer uses the same format, I didn't have to convert data between layers.

**Refactoring.** A few real examples from this project:
- I started with static HTML pages, then switched `/travel` to read from `data/trips.json`, and later from MongoDB through the API. Adding a trip no longer means editing HTML.
- I split the server code into routes, controllers and models (`app_api/routes`, `controllers`, `models`) so each file does one job.
- The two checks for protected routes, `authenticateJWT` and `requireAdmin` in `app_api/config/auth.js`, are written once and reused on every route that needs them.
- In Angular, all API calls live in `trip-data.service.ts`, and the JWT interceptor adds the token to every request, so no component has to deal with headers.

Reusable UI components pay off because you write something once and use it everywhere. The `trip-card` component shows each trip in the same way in the listing, and a fix to it fixes every place it shows up. It also makes the code shorter, keeps the look consistent, and makes each piece easier to test on its own (each component has its own `.spec.ts` file).

## Testing

**Methods, endpoints and security.** The method says what you want to do (`GET` reads, `POST` creates, `PUT` updates, `DELETE` removes), and the endpoint says what you're doing it to (like `/api/trips/:tripCode`). Each combination has to be tested for the right status code and the right data: 200 for a good read, 201 for a create, 204 for a delete, 400 for bad input, 404 for a missing trip, 409 for a duplicate.

Security makes this harder, because now a request can fail for a second reason. After I added JWT login, `POST`, `PUT` and `DELETE` on trips needed an administrator's token. So each test has to log in first, then send the `Authorization: Bearer <token>` header. I also had to test the ways it should fail: no token or a bad token gives a 401, and a normal customer account gives a 403. The scripts `npm run test:security` and `npm run test:booking` cover these cases, and they clean up the data they create. On the Angular side, I tested the login screen and the auth service, and the interceptor logs the user out if the API ever returns a 401. Passwords are never stored. Only a salted PBKDF2 hash is saved.

## Reflection

This course took me from making web pages to building and securing a whole application, from the database to what the user sees. I learned how to build a REST API with Express, model and validate data with Mongoose, render pages with Handlebars, build an Angular app with components, services and routing, and protect it with JWT login and roles. I also got better at things that matter in any developer job: writing tests, tracking down bugs that could be in any layer, cleaning up code as it grows, and using Git to keep track of the work. I can now show a working app that has real security, and explain why I built each part the way I did. That makes me a stronger candidate for full stack and web developer roles.
