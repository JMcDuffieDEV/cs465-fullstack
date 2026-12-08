const mongoose = require('mongoose');
const readLine = require('readline');

const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = `mongodb://${host}/travlr`;

// Connect to the database. If that fails, log why and keep the app running.
const connect = () => {
    setTimeout(() => {
        mongoose.connect(dbURI).catch(err => {
            console.log('Mongoose initial connection error: ', err.message);
        });
    }, 1000);
};

// Log each change in the connection, which helps when tracking down problems.
mongoose.connection.on('connected', () => {
    console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', err => {
    console.log('Mongoose connection error: ', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});

// Windows handles Ctrl+C differently, so we pass it along to run the cleanup below.
if (process.platform === 'win32') {
    const rl = readLine.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    rl.on('SIGINT', () => {
        process.emit('SIGINT');
    });
}

// Close the database connection and note what caused the shutdown.
const gracefulShutdown = async (msg) => {
    await mongoose.connection.close();
    console.log(`Mongoose disconnected through ${msg}`);
};

// Clean up before nodemon restarts the app.
process.once('SIGUSR2', async () => {
    await gracefulShutdown('nodemon restart');
    process.kill(process.pid, 'SIGUSR2');
});

// Clean up when we stop the app ourselves.
process.on('SIGINT', async () => {
    await gracefulShutdown('app termination');
    process.exit(0);
});

// Clean up when a hosting service asks the app to stop.
process.on('SIGTERM', async () => {
    await gracefulShutdown('app shutdown');
    process.exit(0);
});

// Make the first connection.
connect();

// Set up the Trip model so the rest of the app can use it.
require('./travlr');
module.exports = mongoose;
