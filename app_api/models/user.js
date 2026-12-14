const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// How many times the password is scrambled. More rounds make guessing slower.
const ITERATIONS = 210000;

// We never store the password itself, only a salt and the hash made from both.
const userSchema = new mongoose.Schema({
    email: {
        type: String, required: true, unique: true, trim: true, lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'email must be a valid email address']
    },
    name: { type: String, required: true, trim: true },
    // New accounts are customers. Only administrators may change trips.
    role: { type: String, required: true, enum: ['customer', 'admin'], default: 'customer' },
    hash: { type: String, required: true },
    salt: { type: String, required: true }
});

const hashPassword = (password, salt) =>
    crypto.pbkdf2Sync(password, salt, ITERATIONS, 64, 'sha512');

// Store a new password for this user.
userSchema.methods.setPassword = function(password) {
    this.salt = crypto.randomBytes(16).toString('hex');
    this.hash = hashPassword(password, this.salt).toString('hex');
};

// Check a password against the stored hash. The comparison takes the same time
// whether or not it matches, so it gives nothing away.
userSchema.methods.validPassword = function(password) {
    return crypto.timingSafeEqual(Buffer.from(this.hash, 'hex'), hashPassword(password, this.salt));
};

// Create a signed token that proves who the user is for the next hour.
userSchema.methods.generateJWT = function() {
    return jwt.sign(
        { _id: this._id, email: this.email, name: this.name, role: this.role },
        process.env.JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' }
    );
};

const User = mongoose.model('users', userSchema);
module.exports = User;
