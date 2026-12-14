const jwt = require('jsonwebtoken');

// Middleware for protected routes: only requests with a valid token get through.
const authenticateJWT = (req, res, next) => {
    // The header looks like "Authorization: Bearer <token>".
    const [scheme, token] = (req.headers.authorization || '').split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Login required' });
    }

    try {
        // Throws if the token was altered, signed with another secret or has expired.
        req.auth = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
    next();
};

// Use after authenticateJWT: a signed-in customer is still not an administrator.
const requireAdmin = (req, res, next) => {
    if (req.auth.role !== 'admin') {
        return res.status(403).json({ message: 'Administrator access required' });
    }
    next();
};

module.exports = { authenticateJWT, requireAdmin };
