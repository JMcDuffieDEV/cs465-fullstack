// Give a registered account administrator rights:  npm run make-admin -- you@example.com
const Mongoose = require('./db');
const User = require('./user');

const email = (process.argv[2] || '').trim().toLowerCase();

Mongoose.connection.once('connected', async () => {
    try {
        const user = await User.findOneAndUpdate({ email }, { role: 'admin' }).exec();
        if (!user) {
            throw new Error(`No account for "${email}". Register it first with POST /api/register.`);
        }
        console.log(`${email} is now an administrator. Log in again to get a new token.`);
    } catch (err) {
        console.error(err.message);
        process.exitCode = 1;
    } finally {
        await Mongoose.connection.close();
        process.exit();
    }
});
