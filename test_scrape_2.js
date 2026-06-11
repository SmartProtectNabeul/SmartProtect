const fs = require('fs');
const cheerio = require('cheerio');

const html = fs.readFileSync('sample.html', 'utf-8');
const $ = cheerio.load(html);

console.log('js-product-miniature count:', $('.js-product-miniature').length);
console.log('product-miniature count:', $('.product-miniature').length);
console.log('thumbnail count:', $('.thumbnail-container').length);
console.log('product count:', $('.product').length);

const firstArticle = $('article').first().html();
if (firstArticle) {
    console.log('First article HTML:', firstArticle.substring(0, 500));
} else {
    console.log('No articles found');
}
