const fs = require('fs');
const path = require('path');

// Loading db.js connects to the database and sets up the Trip model.
const Mongoose = require('./db');
const Trip = require('./travlr');

// Read the starter trips from data/trips.json.
const trips = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'trips.json'), 'utf8')
);

// Clear out the old trips, then add the starter ones.
const seedDB = async () => {
    await Trip.deleteMany({});
    // Rebuild any outdated index so trip codes really are unique.
    await Trip.syncIndexes();
    await Trip.insertMany(trips);
};

// Once we're connected, load the trips, close the connection, and exit.
Mongoose.connection.once('connected', () => {
    seedDB()
        .then(() => console.log(`Seeded ${trips.length} trips into the trips collection`))
        .catch(err => {
            console.error('Seeding failed: ', err.message);
            process.exitCode = 1;
        })
        .finally(async () => {
            await Mongoose.connection.close();
            process.exit();
        });
});
