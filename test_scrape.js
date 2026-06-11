const fs = require('fs');
const cheerio = require('cheerio');

const html = fs.readFileSync('sample.html', 'utf-8');
const $ = cheerio.load(html);

const firstProduct = $('.js-product-miniature').first();
console.log(firstProduct.html());
