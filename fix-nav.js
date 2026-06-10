const fs = require('fs');
const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
for (let f of files) {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/<li><a href="contact\.html" class="nav-link">Contact<\/a><\/li>/g, '<li><a href="index.html#localisation" class="nav-link">Lieu</a></li>');
  
  // also add id="localisation" to map section in index.html
  if (f === 'index.html') {
    content = content.replace(/<section class="map-section"/g, '<section class="map-section" id="localisation"');
  }

  // also fix SVG in navbar
  content = content.replace(/<svg([^>]+)width="32" height="32"([^>]*)> WhatsApp<\/a>/g, '<svg$1width="20" height="20"$2> WhatsApp</a>');
  
  fs.writeFileSync(f, content);
}
console.log('Fixed nav links, ID, and SVG size');
