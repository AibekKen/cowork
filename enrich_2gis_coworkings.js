const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
  const coworkings = JSON.parse(fs.readFileSync('coworkings_2gis.json', 'utf8'));
  console.log(`Loaded ${coworkings.length} coworkings.`);

  const browser = await puppeteer.launch({ 
    headless: 'new', 
    args: ['--no-sandbox', '--disable-setuid-sandbox'] 
  });
  
  const page = await browser.newPage();
  
  for (let i = 0; i < coworkings.length; i++) {
      const item = coworkings[i];
      if (!item.id) continue;
      
      const firmId = item.id.split('_')[0];
      const url = `https://2gis.kz/almaty/firm/${firmId}`;
      console.log(`[${i+1}/${coworkings.length}] Navigating to ${url}`);
      
      try {
          await page.goto(url, { waitUntil: 'domcontentloaded' });
          const html = await page.content();
          
          // Address
          const titleMatch = html.match(/<title>(.*?)<\/title>/);
          if (titleMatch) {
              const titleParts = titleMatch[1].split(',');
              // Usually the format is: Name, type, Address, Almaty
              // Let's just find the part before " Алматы — 2ГИС"
              const fullTitle = titleMatch[1];
              let addressStr = fullTitle.replace(' — 2ГИС', '').replace('Алматы', '').trim();
              if (addressStr.endsWith(',')) addressStr = addressStr.slice(0, -1);
              
              // Remove name and type if possible
              const nameParts = item.name.split(',');
              nameParts.forEach(np => {
                  addressStr = addressStr.replace(np.trim(), '');
              });
              
              // clean up commas
              addressStr = addressStr.split(',').map(s => s.trim()).filter(s => s).join(', ');
              item.address = addressStr;
          }
          
          // Coordinates
          // Look for "lat":43.xxx,"lon":76.xxx
          const coordMatch = html.match(/\"lat\":(4\d\.\d+),\"lon\":(7\d\.\d+)/);
          if (coordMatch) {
              item.lat = coordMatch[1];
              item.lon = coordMatch[2];
          }
      } catch (e) {
          console.log(`Failed for ${url}: ${e.message}`);
      }
      
      // small delay
      await new Promise(r => setTimeout(r, 1000));
  }
  
  fs.writeFileSync('coworkings_2gis.json', JSON.stringify(coworkings, null, 2));
  console.log('Saved enriched data to coworkings_2gis.json');
  
  await browser.close();
})();
