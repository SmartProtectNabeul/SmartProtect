const axios = require('axios');
const https = require('https');
const fs = require('fs');

async function debug() {
  const url = 'https://imc-tn.tn/21-videosurveillance-';
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
      },
      httpsAgent: new https.Agent({ rejectUnauthorized: false })
    });
    fs.writeFileSync('axios_debug.html', response.data);
    console.log('Saved axios response to axios_debug.html');
  } catch (err) {
    console.error(err.message);
  }
}

debug();
