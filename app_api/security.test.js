// End-to-end checks of login and the protected endpoints, using mock data.
// Needs MongoDB running. Run with: npm run test:security
const assert = require('assert');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const app = require('../app');
const mongoose = require('mongoose');
const Trip = require('./models/travlr');
const User = require('./models/user');

// Mock data made fresh on every run and removed afterwards.
const user = {
    name: 'Security Tester',
    email: `security-test-${Date.now()}@example.com`,
    password: crypto.randomBytes(12).toString('hex')
};
const trip = {
    code: 'SECT270101', name: 'Security Test Reef', length: '3 nights / 4 days',
    start: '2027-01-01', resort: 'Test Cove', perPerson: '699.00',
    image: 'reef1.jpg', description: '<p>Temporary test trip.</p>'
};

let base;
let passed = 0;

const call = async (method, path, { body, token, header } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (header) headers.Authorization = header;
    const res = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch { json = text; }
    return { status: res.status, body: json };
};

const check = async (title, expected, method, path, options) => {
    const res = await call(method, path, options);
    assert.strictEqual(res.status, expected, `${title}: expected ${expected}, got ${res.status}`);
    console.log(`  ok  ${res.status}  ${title}`);
    passed++;
    return res;
};

const run = async () => {
    await mongoose.connection.asPromise();
    await User.init();
    await Trip.deleteOne({ code: trip.code });

    console.log('Register');
    await check('missing fields', 400, 'POST', '/register', { body: { email: user.email } });
    await check('invalid email', 400, 'POST', '/register', { body: { ...user, email: 'nope' } });
    await check('short password', 400, 'POST', '/register', { body: { ...user, password: 'abc' } });
    const registered = await check('new user', 201, 'POST', '/register', { body: { ...user, role: 'admin' } });
    assert.strictEqual(jwt.decode(registered.body.token).role, 'customer', 'register must not grant admin');
    await check('same email again', 409, 'POST', '/register', { body: user });

    const saved = await User.findOne({ email: user.email }).lean();
    assert.ok(saved.hash && saved.salt && !JSON.stringify(saved).includes(user.password));
    console.log('  ok       password is stored only as a salted hash');
    passed++;

    console.log('A customer account cannot change trips');
    const customer = registered.body.token;
    await check('customer POST', 403, 'POST', '/trips', { token: customer, body: trip });
    await check('customer PUT', 403, 'PUT', '/trips/GALR210315', { token: customer, body: { perPerson: '1.00' } });
    await check('customer DELETE', 403, 'DELETE', '/trips/GALR210315', { token: customer });
    await User.updateOne({ email: user.email }, { role: 'admin' });

    console.log('Login');
    await check('missing password', 400, 'POST', '/login', { body: { email: user.email } });
    await check('query object instead of email', 400, 'POST', '/login',
        { body: { email: { $ne: null }, password: user.password } });
    await check('unknown email', 401, 'POST', '/login',
        { body: { email: 'nobody@example.com', password: user.password } });
    await check('wrong password', 401, 'POST', '/login',
        { body: { email: user.email, password: 'wrong-password' } });
    const login = await check('correct email and password', 200, 'POST', '/login',
        { body: { email: user.email.toUpperCase(), password: user.password } });
    const token = login.body.token;
    const claims = jwt.verify(token, process.env.JWT_SECRET);
    assert.strictEqual(claims.email, user.email);
    assert.strictEqual(claims.exp - claims.iat, 3600);

    console.log('Protected endpoints reject bad requests');
    const bad = {
        'no token': {},
        'not a Bearer header': { header: token },
        'garbage token': { token: 'abc.def.ghi' },
        'altered token': { token: token.slice(0, -5) + (token.endsWith('AAAAA') ? 'BBBBB' : 'AAAAA') },
        'other secret': { token: jwt.sign({ email: user.email }, 'not-the-secret') },
        'expired token': {
            token: jwt.sign({ email: user.email, exp: Math.floor(Date.now() / 1000) - 60 },
                process.env.JWT_SECRET)
        },
        'unsigned token': { token: jwt.sign({ email: user.email }, null, { algorithm: 'none' }) }
    };
    await check('add trip with a valid token (setup)', 201, 'POST', '/trips', { token, body: trip });
    const other = { ...trip, code: 'SECT270202' };
    for (const [why, auth] of Object.entries(bad)) {
        await check(`POST   ${why}`, 401, 'POST', '/trips', { ...auth, body: other });
        await check(`PUT    ${why}`, 401, 'PUT', `/trips/${trip.code}`, { ...auth, body: { perPerson: '1.00' } });
        await check(`DELETE ${why}`, 401, 'DELETE', `/trips/${trip.code}`, auth);
    }
    assert.strictEqual(await Trip.countDocuments({ code: other.code }), 0);
    assert.strictEqual((await Trip.findOne({ code: trip.code }).lean()).perPerson, trip.perPerson);
    console.log('  ok       rejected requests changed nothing in the database');
    passed++;

    console.log('Public reads stay open');
    await check('list trips without a token', 200, 'GET', '/trips');
    await check('one trip without a token', 200, 'GET', `/trips/${trip.code}`);

    console.log('Search');
    const codes = async (query) =>
        (await check(`search ${query}`, 200, 'GET', `/trips?${query}`)).body.map(t => t.code);
    assert.ok((await codes('location=test+cove')).includes(trip.code));
    assert.ok((await codes('maxPrice=699')).includes(trip.code));
    assert.ok(!(await codes('maxPrice=698.99')).includes(trip.code));
    assert.ok(!(await codes('location=test+cove&maxPrice=1')).includes(trip.code));
    assert.deepStrictEqual(await codes('location=.*'), []);
    assert.ok((await codes('location[$ne]=x&maxPrice=abc')).includes(trip.code));

    console.log('CRUD with a valid token');
    await check('update trip', 200, 'PUT', `/trips/${trip.code}`, { token, body: { perPerson: '749.00' } });
    await check('delete trip', 204, 'DELETE', `/trips/${trip.code}`, { token });
    await check('deleted trip is gone', 404, 'GET', `/trips/${trip.code}`);
};

const server = app.listen(0, async () => {
    base = `http://localhost:${server.address().port}/api`;
    let failed = false;
    try {
        await run();
        console.log(`\nAll ${passed} security checks passed.`);
    } catch (err) {
        failed = true;
        console.error(`\nFAILED: ${err.message}`);
    } finally {
        await Trip.deleteMany({ code: /^SECT/ });
        await User.deleteOne({ email: user.email });
        await mongoose.connection.close();
        process.exit(failed ? 1 : 0);
    }
});
