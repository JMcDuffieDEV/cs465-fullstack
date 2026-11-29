const mongoose = require('mongoose');
const readLine = require('readline');

const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = `mongodb://${host}/travlr`;

// Connect to MongoDB and log the error instead of crashing if it is not running.
const connect = () => {
    setTimeout(() => {
        mongoose.connect(dbURI).catch(err => {
            console.log('Mongoose initial connection error: ', err.message);
        });
    }, 1000);
};

// Log connection events so problems are easy to spot.
mongoose.connection.on('connected', () => {
    console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', err => {
    console.log('Mongoose connection error: ', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});

// Pass Ctrl+C through to Node on Windows so the shutdown steps below still run.
if (process.platform === 'win32') {
    const rl = readLine.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    rl.on('SIGINT', () => {
        process.emit('SIGINT');
    });
}

// Close the connection cleanly. Newer Mongoose returns a promise instead of taking a callback.
const gracefulShutdown = async (msg) => {
    await mongoose.connection.close();
    console.log(`Mongoose disconnected through ${msg}`);
};

// Close the connection when nodemon restarts the app.
process.once('SIGUSR2', async () => {
    await gracefulShutdown('nodemon restart');
    process.kill(process.pid, 'SIGUSR2');
});

// Close the connection when the app is stopped.
process.on('SIGINT', async () => {
    await gracefulShutdown('app termination');
    process.exit(0);
});

// Close the connection when a container stops the app.
process.on('SIGTERM', async () => {
    await gracefulShutdown('app shutdown');
    process.exit(0);
});

// Start the first connection attempt.
connect();

// Register the Trip model so it is ready once this module is loaded.
require('./travlr');
module.exports = mongoose;
