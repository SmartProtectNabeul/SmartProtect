const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, 'js', 'data.js');
let dataJsContent = fs.readFileSync(dataFile, 'utf-8');

const videosurveillanceProducts = JSON.parse(fs.readFileSync('videosurveillance.json', 'utf-8'));
const alarmeProducts = JSON.parse(fs.readFileSync('alarme.json', 'utf-8'));

const allScraped = [...videosurveillanceProducts, ...alarmeProducts];

let injectedString = '';
allScraped.forEach(p => {
  injectedString += '    ' + JSON.stringify(p, null, 2).replace(/\n/g, '\n    ') + ',\n';
});

// find products array start
const searchStr = 'products: [';
const insertPos = dataJsContent.indexOf(searchStr) + searchStr.length + 1; // +1 for the newline

const newContent = dataJsContent.slice(0, insertPos) + injectedString + dataJsContent.slice(insertPos);

fs.writeFileSync(dataFile, newContent);
console.log('Successfully injected scraped products into js/data.js');
