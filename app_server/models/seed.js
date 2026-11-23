const fs = require('fs');
const path = require('path');

// Loading db.js connects to MongoDB and registers the Trip model.
const Mongoose = require('./db');
const Trip = require('./travlr');

// Read the seed data from data/trips.json
const trips = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'trips.json'), 'utf8')
);

// Delete any existing records, then insert the seed data
const seedDB = async () => {
    await Trip.deleteMany({});
    await Trip.insertMany(trips);
};

// Close the connection and exit once seeding finishes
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
