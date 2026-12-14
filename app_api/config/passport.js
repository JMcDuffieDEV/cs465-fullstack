const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/user');

// Check the email and password against our users collection.
passport.use(new LocalStrategy(
    { usernameField: 'email' },
    async (email, password, done) => {
        try {
            const user = await User.findOne({ email: email.trim().toLowerCase() }).exec();

            // Same message for both mistakes, so nobody can find out which emails have accounts.
            if (!user || !user.validPassword(password)) {
                return done(null, false, { message: 'Incorrect email or password' });
            }
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }
));
