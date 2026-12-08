const port = process.env.PORT || 3000;
const tripsEndpoint = `http://localhost:${port}/api/trips`;
const options = {
    method: 'GET',
    headers: {
        Accept: 'application/json'
    }
};

// Ask our API for the trips, then show them on the travel page.
const travel = async (req, res) => {
    await fetch(tripsEndpoint, options)
        .then(response => response.json())
        .then(json => {
            let message = null;

            // Tell the visitor if the lookup failed or there are no trips yet.
            if (!(json instanceof Array)) {
                message = 'API lookup error';
                json = [];
            } else if (!json.length) {
                message = 'No trips exist in our database!';
            }
            res.render('travel', { title: 'Travel', page: 'travel', trips: json, message });
        })
        .catch(err => res.status(500).send(err.message));
};

module.exports = {
    travel
};
