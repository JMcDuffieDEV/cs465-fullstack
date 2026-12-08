// Make sure bad trip data gets rejected. No database is needed for this test.
const assert = require('assert');
const Trip = require('./travlr');

const good = {
    code: 'GALR210315', name: 'Gale Reef', length: '4 nights / 5 days',
    start: '2026-03-15T00:00:00Z', resort: 'Emerald Bay', perPerson: '799.00',
    image: 'reef1.jpg', description: '<p>text</p>'
};

(async () => {
await new Trip(good).validate(); // The test stops here if a good trip is rejected.


const bad = {
    'missing name': { ...good, name: undefined },
    'missing start': { ...good, start: undefined },
    'invalid start date': { ...good, start: 'not-a-date' },
    'malformed code': { ...good, code: 'gale1' },
    'non-price perPerson': { ...good, perPerson: 'cheap' },
    'non-image file': { ...good, image: 'reef1.txt' }
};
for (const [label, doc] of Object.entries(bad)) {
    await assert.rejects(new Trip(doc).validate(), `${label} should be rejected`);
    console.log(`ok - rejects ${label}`);
}
console.log('PASS: schema validation');
})().catch(err => { console.error('FAIL:', err.message); process.exit(1); });
