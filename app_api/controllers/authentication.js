const passport = require('passport');
const User = require('../models/user');

const MIN_PASSWORD_LENGTH = 8;

// Each field must be text and not empty. This also stops someone from sending
// an object that would change the database query.
const hasText = (body, fields) =>
    fields.every(f => body && typeof body[f] === 'string' && body[f].trim() !== '');

// POST /api/register: create a user and return a token.
const register = async (req, res) => {
    if (!hasText(req.body, ['name', 'email', 'password'])) {
        return res.status(400).json({ message: 'All fields required' });
    }
    if (req.body.password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400)
            .json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
    }

    try {
        const user = new User({ name: req.body.name, email: req.body.email });
        user.setPassword(req.body.password);
        await user.save();
        res.status(201).json({ token: user.generateJWT() });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'That email is already registered' });
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        res.status(500).json({ message: 'Could not register user' });
    }
};

// POST /api/login: check the email and password and return a token.
const login = (req, res) => {
    if (!hasText(req.body, ['email', 'password'])) {
        return res.status(400).json({ message: 'All fields required' });
    }

    // We use tokens, so Passport does not need to keep a session.
    passport.authenticate('local', { session: false }, (err, user, info) => {
        if (err) {
            return res.status(500).json({ message: 'Could not log in' });
        }
        if (!user) {
            return res.status(401).json(info);
        }
        res.status(200).json({ token: user.generateJWT() });
    })(req, res);
};

module.exports = { register, login };
