const port = process.env.PORT || 3000;
const tripsEndpoint = `http://localhost:${port}/api/trips`;
const options = {
    method: 'GET',
    headers: {
        Accept: 'application/json'
    }
};

// Read a search box from the address. Anything that isn't plain text is ignored.
const text = value => (typeof value === 'string' ? value.trim() : '');

// Ask our API for the trips that match the search, then show them on the travel page.
const travel = async (req, res) => {
    const search = { location: text(req.query.location), maxPrice: text(req.query.maxPrice) };

    await fetch(`${tripsEndpoint}?${new URLSearchParams(search)}`, options)
        .then(response => response.json())
        .then(json => {
            let message = null;

            // Tell the visitor if the lookup failed or nothing was found.
            if (!(json instanceof Array)) {
                message = 'API lookup error';
                json = [];
            } else if (!json.length) {
                message = search.location || search.maxPrice
                    ? 'No trips match your search.'
                    : 'No trips exist in our database!';
            }
            res.render('travel', { title: 'Travel', page: 'travel', trips: json, message, search });
        })
        .catch(err => res.status(500).send(err.message));
};

// Show one trip on its own page.
const tripDetails = async (req, res, next) => {
    try {
        const response = await fetch(`${tripsEndpoint}/${encodeURIComponent(req.params.tripCode)}`, options);
        if (!response.ok) {
            return next(); // An unknown code becomes the usual "not found" page.
        }
        const [trip] = await response.json();
        const canBook = new Date(trip.start) > new Date();
        res.render('trip-details', { title: trip.name, page: 'travel', trip, canBook });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    travel,
    tripDetails
};
