const fs = require('fs');
const cheerio = require('cheerio');
const html = fs.readFileSync('2gis_firm_debug.html', 'utf8');
const $ = cheerio.load(html);

// Try to find the address
// It is usually inside a div with class containing 'address' or next to a pin icon
const texts = [];
$('*').each((i, el) => {
    const t = $(el).clone().children().remove().end().text().trim();
    if (t.length > 5 && t.length < 100) {
        texts.push(t);
    }
});
const almatyTexts = texts.filter(t => t.includes('Алматы'));
console.log('Texts with Алматы:', almatyTexts);

// Try to find lat/lon
// They are sometimes in href of map links
const links = [];
$('a').each((i, el) => {
    const href = $(el).attr('href');
    if (href && (href.includes('lat') || href.includes('lon') || href.includes('geo'))) {
        links.push(href);
    }
});
console.log('Map links:', links);

// See if there is any JSON-like data in scripts
$('script').each((i, el) => {
    const scriptContent = $(el).html();
    if (scriptContent.includes('lat') || scriptContent.includes('lon')) {
        console.log('Found script with coordinates:', scriptContent.substring(0, 150));
    }
});
