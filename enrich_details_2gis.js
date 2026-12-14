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
      console.log(`[${i+1}/${coworkings.length}] Fetching details for ${item.name} (${url})`);
      
      try {
          await page.goto(url, { waitUntil: 'networkidle2' });
          
          const details = await page.evaluate(async () => {
             const result = {
                 phones: [],
                 socials: [],
                 prices: [],
                 amenities: [],
                 schedule: []
             };
             
             // 1. Phones (click show phone button if exists)
             const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Показать телефон'));
             if (btn) {
                 btn.click();
                 await new Promise(r => setTimeout(r, 500)); // wait for phone to reveal
             }
             document.querySelectorAll('a[href^="tel:"]').forEach(a => {
                 result.phones.push(a.innerText.trim());
             });
             
             // 2. Socials
             document.querySelectorAll('a[target="_blank"]').forEach(a => {
                 const href = a.href;
                 if (href && (href.includes('instagram.com') || href.includes('t.me') || href.includes('wa.me') || !href.includes('2gis'))) {
                     result.socials.push(href);
                 }
             });
             
             // 3. Info text (prices, amenities)
             const allDivs = Array.from(document.querySelectorAll('div, span'));
             allDivs.forEach(d => {
                 const text = d.innerText || '';
                 if (text.includes('Удобства') && text.length < 200 && text.includes('\\n')) {
                     result.amenities.push(text.replace('Удобства', '').trim());
                 }
                 if (text.includes('мес') || text.includes('день') || text.includes('₸') || text.includes('тенге') || text.includes('час')) {
                     if (text.length < 50 && !result.prices.includes(text)) {
                         result.prices.push(text.trim());
                     }
                 }
             });
             
             // Clean up
             result.socials = [...new Set(result.socials)];
             result.phones = [...new Set(result.phones)];
             result.prices = [...new Set(result.prices)].filter(p => /\d/.test(p));
             
             return result;
          });
          
          item.phones = details.phones;
          item.socials = details.socials;
          item.prices = details.prices;
          item.amenities = details.amenities;
          item.schedule = details.schedule;
          
      } catch (e) {
          console.log(`Failed for ${url}: ${e.message}`);
      }
      
      // small delay
      await new Promise(r => setTimeout(r, 500));
  }
  
  fs.writeFileSync('coworkings_2gis.json', JSON.stringify(coworkings, null, 2));
  console.log('Saved detailed data to coworkings_2gis.json');
  
  await browser.close();
})();
