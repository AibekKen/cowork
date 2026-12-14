const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
  console.log('Starting puppeteer with stealth...');
  const browser = await puppeteer.launch({ 
    headless: 'new', 
    args: ['--no-sandbox', '--disable-setuid-sandbox'] 
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  
  let coworkings = [];
  
  page.on('response', async response => {
    const url = response.url();
    if (url.includes('api.2gis') && url.includes('items')) {
      try {
        const text = await response.text();
        const json = JSON.parse(text);
        if (json.result && json.result.items) {
          console.log(`Found ${json.result.items.length} items in API response`);
          for (let item of json.result.items) {
            coworkings.push({
              id: item.id || '',
              name: item.name || '',
              address: item.address_name || (item.address && item.address.building_name) || '',
              rating: (item.reviews && item.reviews.general_rating) || '',
              reviews: (item.reviews && item.reviews.general_review_count) || '',
              type: item.type || '',
              lat: item.point ? item.point.lat : '',
              lon: item.point ? item.point.lon : ''
            });
          }
        }
      } catch(e) {}
    }
  });

  const url = `https://2gis.kz/almaty/search/%D0%BA%D0%BE%D0%B2%D0%BE%D1%80%D0%BA%D0%B8%D0%BD%D0%B3`;
  await page.goto(url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 4000));
  
  // Try to scroll down to load more items on the left panel
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => {
      document.querySelectorAll('div').forEach(d => {
        const style = window.getComputedStyle(d);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          d.scrollBy(0, 2000);
        }
      });
    });
    await new Promise(r => setTimeout(r, 2000));
  }
  
  const uniqueCoworkings = Array.from(new Set(coworkings.map(a => a.id)))
    .map(id => coworkings.find(a => a.id === id))
    .filter(a => a);
    
  console.log(`Total Extracted ${uniqueCoworkings.length} items from API`);

  if (uniqueCoworkings.length > 0) {
      const header = Object.keys(uniqueCoworkings[0]).join(',') + '\n';
      const rows = uniqueCoworkings.map(c => {
          return Object.values(c).map(v => {
              const val = v ? String(v).replace(/"/g, '""') : '';
              return `"${val}"`;
          }).join(',');
      }).join('\n');
      
      fs.writeFileSync('coworkings_2gis.csv', header + rows);
      console.log('Saved to coworkings_2gis.csv');
  } else {
      console.log('No data found from API.');
      const html = await page.content();
      fs.writeFileSync('2gis_debug.html', html);
      await page.screenshot({ path: '2gis_debug.png' });
      console.log('Saved debug html and screenshot');
  }

  await browser.close();
})();
