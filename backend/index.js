const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 5000;

app.use(express.json());

const LOCATIONIQ_API_KEY = process.env.LOCATIONIQ_API_KEY;

app.post('/find-place', async (req, res) => {
  console.log('Received request:', req.body);
  
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query parameter is required.' });
  }

  const encodedQuery = encodeURIComponent(query);
  const apiUrl = `https://us1.locationiq.com/v1/search.php?key=${LOCATIONIQ_API_KEY}&q=${encodedQuery}&format=json`;

  try {
    const response = await axios.get(apiUrl);
    const results = response.data;

    if (!results || results.length === 0) {
      return res.status(404).json({ message: "Sorry, I couldn't find any locations for that query." });
    }

    const topResult = results[0];
    const placeName = topResult.display_name;

    const encodedPlaceName = encodeURIComponent(placeName);
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedPlaceName}`;

    res.json({
      place_name: placeName,
      latitude: topResult.lat,
      longitude: topResult.lon,
      map_url: mapUrl,
    });
  } catch (error) {
    console.error('Error calling LocationIQ API:', error.message);
    res.status(500).json({ error: 'Failed to fetch location data.' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});