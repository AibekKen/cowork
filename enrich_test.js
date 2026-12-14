const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
  const coworkings = JSON.parse(fs.readFileSync('coworkings_2gis.json', 'utf8'));
  const browser = await puppeteer.launch({ 
    headless: 'new', 
    args: ['--no-sandbox', '--disable-setuid-sandbox'] 
  });
  const page = await browser.newPage();
  
  const item = coworkings[0];
  const firmId = item.id.split('_')[0];
  const url = `https://2gis.kz/almaty/firm/${firmId}`;
  await page.goto(url, { waitUntil: 'networkidle2' });
  
  const html = await page.content();
  fs.writeFileSync('2gis_firm_debug.html', html);
  console.log('Saved 2gis_firm_debug.html');
  
  await browser.close();
})();
