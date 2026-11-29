const port = process.env.PORT || 3000;
const tripsEndpoint = `http://localhost:${port}/api/trips`;
const options = {
    method: 'GET',
    headers: {
        Accept: 'application/json'
    }
};

// Request the trips from the API and send them to the travel view.
const travel = async (req, res) => {
    await fetch(tripsEndpoint, options)
        .then(response => response.json())
        .then(json => {
            let message = null;

            // Show a message if the API did not return a list or the list is empty.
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
