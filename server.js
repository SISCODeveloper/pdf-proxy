const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

app.post('/get-pdf', async (req, res) => {
    const { badge, iqama, date, period } = req.body;

    if (!badge || !iqama || !date || !period) {
        return res.status(400).send({
            success: false,
            message: 'Missing required fields: badge, iqama, date, or period.'
        });
    }

    // NetSuite Scriptlet URL using script=2488 (the one that works).
    // Suitelet should read request parameter `date` (DD MM YYYY from the client).
    const netsuiteUrl = `https://8869626.extforms.netsuite.com/app/site/hosting/scriptlet.nl?script=2488&deploy=1&compid=8869626&ns-at=AAEJ7tMQkTY6YGNLMcMWnbPLXKyZrvVj-VOqKQqzhvPOeXo_ETk&badge=${encodeURIComponent(badge)}&iqama=${encodeURIComponent(iqama)}&date=${encodeURIComponent(date)}&postingPeriodText=${encodeURIComponent(period)}`;

    try {
        const response = await axios.get(netsuiteUrl);

        // Return NetSuite response as-is (whether it's JSON or not)
        res.send(response.data);
    } catch (error) {
        console.error('Error fetching from NetSuite:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error fetching from NetSuite',
            error: error.message
        });
    }
});

// Render requires this dynamic port handling
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Proxy running on port ${port}`);
});
