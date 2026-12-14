const { signIn, signOut } = require('../session');

const port = process.env.PORT || 3000;
const api = `http://localhost:${port}/api`;

// Send a request to our API and hand back the status and any JSON it returns.
const callApi = async (method, path, { body, token } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(api + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await response.text();
    return { ok: response.ok, status: response.status, data: text ? JSON.parse(text) : null };
};

// After logging in, only send people back to a trip page on this site.
const safeNext = next => (/^\/travel\/[A-Z]{4}\d{6}$/.test(next) ? next : '/reservations');

const showLogin = (res, values = {}) =>
    res.render('login', { title: 'Log In', page: 'login', ...values });
const showRegister = (res, values = {}) =>
    res.render('register', { title: 'Sign Up', page: 'register', ...values });

const loginForm = (req, res) => showLogin(res, { next: req.query.next });
const registerForm = (req, res) => showRegister(res);

const login = async (req, res, next) => {
    const { email, password } = req.body;
    try {
        const result = await callApi('POST', '/login', { body: { email, password } });
        if (!result.ok) {
            res.status(result.status);
            return showLogin(res, { message: result.data.message, email, next: req.body.next });
        }
        signIn(res, result.data.token);
        res.redirect(safeNext(req.body.next));
    } catch (err) {
        next(err);
    }
};

const register = async (req, res, next) => {
    const { name, email, password, confirm } = req.body;
    if (password !== confirm) {
        res.status(400);
        return showRegister(res, { message: 'The passwords do not match', name, email });
    }
    try {
        const result = await callApi('POST', '/register', { body: { name, email, password } });
        if (!result.ok) {
            res.status(result.status);
            return showRegister(res, { message: result.data.message, name, email });
        }
        signIn(res, result.data.token);
        res.redirect('/travel');
    } catch (err) {
        next(err);
    }
};

const logout = (req, res) => {
    signOut(res);
    res.redirect('/');
};

// Work out the day the trip ends from text such as "4 nights / 5 days".
const endDate = ({ start, length }) => {
    const nights = /(\d+)\s*night/i.exec(length);
    return nights ? new Date(new Date(start).getTime() + nights[1] * 24 * 60 * 60 * 1000) : null;
};

const renderItinerary = async (req, res, message) => {
    const result = await callApi('GET', '/bookings', { token: req.token });
    const bookings = result.ok ? result.data.map(b => ({ ...b, end: endDate(b) })) : [];
    res.render('reservations', {
        title: 'My Itinerary', page: 'reservations', bookings,
        message: message || (result.ok ? null : result.data.message)
    });
};

const reservations = async (req, res, next) => {
    if (!req.token) return res.redirect('/login');
    try {
        await renderItinerary(req, res, req.query.booked ? 'Your trip is booked!' : null);
    } catch (err) {
        next(err);
    }
};

const book = async (req, res, next) => {
    const { tripCode } = req.params;
    if (!req.token) {
        return res.redirect(`/login?next=${encodeURIComponent(`/travel/${tripCode}`)}`);
    }
    try {
        const result = await callApi('POST', '/bookings',
            { token: req.token, body: { tripCode, travelers: req.body.travelers } });
        if (result.ok) return res.redirect('/reservations?booked=1');

        res.status(result.status);
        await renderItinerary(req, res, result.data.message);
    } catch (err) {
        next(err);
    }
};

const cancel = async (req, res, next) => {
    if (!req.token) return res.redirect('/login');
    try {
        await callApi('DELETE', `/bookings/${encodeURIComponent(req.params.bookingId)}`, { token: req.token });
        res.redirect('/reservations');
    } catch (err) {
        next(err);
    }
};

module.exports = { loginForm, login, registerForm, register, logout, reservations, book, cancel };
