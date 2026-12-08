// Make sure the database matches our starter trips and can send them as JSON.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const Mongoose = require('./db');
const Trip = require('./travlr');

const expected = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'trips.json'), 'utf8')
);

Mongoose.connection.once('connected', async () => {
    try {
        const docs = await Trip.find({}).lean();
        const json = JSON.parse(JSON.stringify(docs)); // Turning the data into JSON and back shows that it converts cleanly.
        assert.strictEqual(json.length, expected.length, 'trip count mismatch');
        for (const e of expected) {
            const t = json.find(d => d.code === e.code);
            assert.ok(t, `missing trip ${e.code}`);
            for (const k of ['code', 'name', 'length', 'resort', 'perPerson', 'image', 'description']) {
                assert.strictEqual(typeof t[k], 'string', `${e.code}.${k} should be a string`);
                assert.strictEqual(t[k], e[k], `${e.code}.${k} differs from trips.json`);
            }
            assert.strictEqual(new Date(t.start).toISOString(), new Date(e.start).toISOString());
        }
        console.log(JSON.stringify(json, null, 2));
        console.log(`PASS: ${json.length} trips found with correct fields and returned as JSON`);
    } catch (err) {
        console.error('FAIL: ', err.message);
        process.exitCode = 1;
    } finally {
        await Mongoose.connection.close();
        process.exit();
    }
});
