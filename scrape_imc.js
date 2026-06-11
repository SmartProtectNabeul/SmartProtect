const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const https = require('https');

const categoriesToScrape = [
  { name: 'videosurveillance', url: 'https://imc-tn.tn/21-videosurveillance-' },
  { name: 'alarme', url: 'https://imc-tn.tn/22-alarme' }
];

const assetsDir = path.join(__dirname, 'assets', 'scraped');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Function to download an image
async function downloadImage(url, filepath) {
  if (!url) return null;
  if (!url.startsWith('http')) {
    url = 'https://imc-tn.tn' + url;
  }
  try {
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream',
      httpsAgent: new https.Agent({ rejectUnauthorized: false })
    });
    return new Promise((resolve, reject) => {
      const writer = fs.createWriteStream(filepath);
      response.data.pipe(writer);
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  } catch (error) {
    console.error(`Failed to download image: ${url}`, error.message);
    return null;
  }
}

const { execSync } = require('child_process');

async function scrapeCategory(category) {
  console.log(`Scraping category: ${category.name}`);
  try {
    const html = execSync(`curl.exe -s "${category.url}"`).toString();
    const $ = cheerio.load(html);
    
    const products = [];
    const productElements = $('.js-product-miniature');
    
    console.log(`Found ${productElements.length} products on first page.`);

    for (let i = 0; i < productElements.length; i++) {
      const el = productElements[i];
      const name = $(el).find('.product-name a').text().trim() || $(el).find('h5[itemprop="name"]').text().trim();
      let priceText = $(el).find('.price.product-price').text().trim() || $(el).find('[itemprop="price"]').attr('content');
      let price = 0;
      if (priceText) {
         priceText = priceText.replace(/[^0-9,.]/g, '').replace(',', '.');
         price = parseFloat(priceText);
      }
      
      let imageUrl = $(el).find('img.js-lazy').attr('data-original');
      if (!imageUrl) {
        imageUrl = $(el).find('img').attr('src');
      }

      const shortDesc = $(el).find('.product-description-short').text().trim();
      let id = $(el).find('.add-to-cart').attr('data-id-product');
      if (!id) id = `PROD-${Date.now()}-${i}`;
      
      let localImagePath = null;
      if (imageUrl) {
        const ext = path.extname(new URL(imageUrl, 'https://imc-tn.tn').pathname) || '.jpg';
        const filename = `${category.name}_${id}${ext}`;
        localImagePath = `assets/scraped/${filename}`;
        
        await downloadImage(imageUrl, path.join(__dirname, localImagePath));
      }

      products.push({
        id: id,
        name: name,
        category: category.name,
        price: price,
        oldPrice: null, // Scraper can be enhanced to find old price
        image: localImagePath,
        badge: null,
        availability: 'En stock',
        shortDesc: shortDesc,
        description: shortDesc,
        specs: {},
        features: [],
        warranty: '1 an de garantie',
        installation: 'Disponible',
        tags: [category.name]
      });
    }

    // Save JSON
    const jsonPath = path.join(__dirname, `${category.name}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2));
    console.log(`Saved ${products.length} products to ${category.name}.json`);

  } catch (error) {
    console.error(`Error scraping ${category.name}:`, error.message);
  }
}

async function main() {
  for (const cat of categoriesToScrape) {
    await scrapeCategory(cat);
  }
  console.log('Scraping complete!');
}

main();
