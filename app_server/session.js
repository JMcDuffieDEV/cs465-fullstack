const jwt = require('jsonwebtoken');

const COOKIE = 'travlr_token';

// Scripts on the page can't read this cookie, and other sites can't post with it.
const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
};

const signIn = (res, token) => res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
const signOut = (res) => res.clearCookie(COOKIE, cookieOptions);

// Runs before every page, so the header knows whether someone is logged in.
const readSession = (req, res, next) => {
    const token = req.cookies[COOKIE];
    if (token) {
        try {
            res.locals.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
            req.token = token;
        } catch (err) {
            signOut(res); // Expired or altered, so treat the visitor as logged out.
        }
    }
    next();
};

module.exports = { readSession, signIn, signOut };
