const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/user');

// Sign in with an email address and password checked against our users collection.
passport.use(new LocalStrategy(
    { usernameField: 'email' },
    async (email, password, done) => {
        try {
            const user = await User.findOne({ email: email.trim().toLowerCase() }).exec();

            // One message for both cases, so nobody can learn which emails exist.
            if (!user || !user.validPassword(password)) {
                return done(null, false, { message: 'Incorrect email or password' });
            }
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }
));
