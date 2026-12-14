// Checks booking and the itinerary, through both the API and the web pages.
// Needs MongoDB running. Run with: npm run test:booking
const assert = require('assert');
const crypto = require('crypto');

const PORT = 3999; // The web pages call the API on this port.
process.env.PORT = PORT;
const app = require('../app');
const mongoose = require('mongoose');
const Trip = require('./models/travlr');
const User = require('./models/user');
const Booking = require('./models/booking');

const site = `http://localhost:${PORT}`;
const password = crypto.randomBytes(12).toString('hex');
const emails = ['one', 'two', 'web'].map(n => `booking-test-${n}-${Date.now()}@example.com`);
const trip = {
    code: 'BOOK270101', name: 'Booking Test Reef', length: '3 nights / 4 days',
    start: '2099-01-01', resort: 'Test Cove', perPerson: '699.00',
    image: 'reef1.jpg', description: '<p>Temporary test trip.</p>'
};
const oldTrip = { ...trip, code: 'BOOK200101', start: '2020-01-01' };
let passed = 0;

const ok = (title) => { console.log(`  ok  ${title}`); passed++; };

const api = async (title, expected, method, path, { token, body } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${site}/api${path}`, { method, headers, body: body && JSON.stringify(body) });
    assert.strictEqual(res.status, expected, `${title}: expected ${expected}, got ${res.status}`);
    ok(`${res.status}  ${title}`);
    const text = await res.text();
    return text ? JSON.parse(text) : null;
};

// Act like a browser: send a form or open a page, without following redirects.
const page = async (title, expected, path, { form, cookie } = {}) => {
    const res = await fetch(site + path, {
        method: form ? 'POST' : 'GET',
        headers: cookie ? { cookie } : {},
        body: form && new URLSearchParams(form),
        redirect: 'manual'
    });
    assert.strictEqual(res.status, expected, `${title}: expected ${expected}, got ${res.status}`);
    ok(`${res.status}  ${title}`);
    return { headers: res.headers, html: await res.text() };
};

const run = async () => {
    await mongoose.connection.asPromise();
    await Promise.all([User.init(), Booking.init()]);
    await Trip.deleteMany({ code: /^BOOK/ });
    await Trip.create([trip, oldTrip]);

    console.log('Booking API');
    const [one, two] = await Promise.all(emails.slice(0, 2).map(async email =>
        (await api('register a customer', 201, 'POST', '/register',
            { body: { name: 'Booker', email, password } })).token));

    const body = { tripCode: trip.code, travelers: 2 };
    await api('book without a token', 401, 'POST', '/bookings', { body });
    await api('list without a token', 401, 'GET', '/bookings');
    for (const travelers of [0, 11, 1.5, 'two']) {
        await api(`book for ${travelers} travelers`, 400, 'POST', '/bookings',
            { token: one, body: { ...body, travelers } });
    }
    await api('unknown trip', 404, 'POST', '/bookings', { token: one, body: { ...body, tripCode: 'NOPE000000' } });
    await api('trip that has left', 400, 'POST', '/bookings', { token: one, body: { ...body, tripCode: oldTrip.code } });
    const booking = await api('book a trip', 201, 'POST', '/bookings', { token: one, body });
    await api('book it twice', 409, 'POST', '/bookings', { token: one, body });

    let list = await api('see own itinerary', 200, 'GET', '/bookings', { token: one });
    assert.strictEqual(list.length, 1);
    assert.strictEqual(list[0].total, '1398.00');
    assert.strictEqual((await api('another customer sees nothing', 200, 'GET', '/bookings', { token: two })).length, 0);
    await api("cancel someone else's booking", 404, 'DELETE', `/bookings/${booking._id}`, { token: two });
    await api('cancel with a made-up id', 404, 'DELETE', '/bookings/nonsense', { token: one });

    await Trip.updateOne({ code: trip.code }, { perPerson: '999.00' });
    list = await api('price change', 200, 'GET', '/bookings', { token: one });
    assert.strictEqual(list[0].perPerson, '699.00', 'the booked price must not change');
    await Trip.deleteOne({ code: trip.code });
    list = await api('trip removed', 200, 'GET', '/bookings', { token: one });
    assert.strictEqual(list[0].listed, false);
    await api('cancel own booking', 204, 'DELETE', `/bookings/${booking._id}`, { token: one });
    await Trip.create(trip);

    console.log('Web pages');
    const account = { name: 'Web Booker', email: emails[2], password, confirm: password };
    await page('itinerary needs a login', 302, '/reservations');
    await page('booking needs a login', 302, `/travel/${trip.code}/book`, { form: { travelers: 1 } });
    await page('passwords must match', 400, '/register', { form: { ...account, confirm: 'different-one' } });
    const signedUp = await page('sign up', 302, '/register', { form: account });
    const cookie = signedUp.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Lax/i);
    await page('wrong password', 401, '/login', { form: { email: emails[2], password: 'wrong-password' } });
    const away = await page('log in ignores outside addresses', 302, '/login',
        { form: { email: emails[2], password, next: 'https://example.com' } });
    assert.strictEqual(away.headers.get('location'), '/reservations');

    const session = { cookie: cookie.split(';')[0] };
    assert.match((await page('trip page offers booking', 200, `/travel/${trip.code}`, session)).html, /Book this trip/);
    await page('book from the page', 302, `/travel/${trip.code}/book`, { ...session, form: { travelers: 3 } });
    const itinerary = (await page('itinerary shows the trip', 200, '/reservations', session)).html;
    assert.match(itinerary, /Booking Test Reef/);
    assert.match(itinerary, /January 1, 2099 to January 4, 2099/);
    assert.match(itinerary, /Total \$2097\.00/);
    const cancelPath = /action="(\/reservations\/[a-f0-9]+\/cancel)"/.exec(itinerary)[1];
    await page('cancel from the page', 302, cancelPath, { ...session, form: {} });
    assert.match((await page('itinerary is empty again', 200, '/reservations', session)).html, /no trips booked/);
    await page('altered cookie counts as logged out', 302, '/reservations', { cookie: session.cookie + 'x' });
};

const server = app.listen(PORT, async () => {
    let failed = false;
    try {
        await run();
        console.log(`\nAll ${passed} booking checks passed.`);
    } catch (err) {
        failed = true;
        console.error(`\nFAILED: ${err.message}`);
    } finally {
        const users = await User.find({ email: { $in: emails } });
        await Booking.deleteMany({ user: { $in: users.map(u => u._id) } });
        await User.deleteMany({ email: { $in: emails } });
        await Trip.deleteMany({ code: /^BOOK/ });
        server.close();
        await mongoose.connection.close();
        process.exit(failed ? 1 : 0);
    }
});
