const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ 
    headless: 'new', 
    args: ['--no-sandbox', '--disable-setuid-sandbox'] 
  });
  
  const page = await browser.newPage();
  
  // Test with a known coworking (SmArt.Point)
  const firmId = '70000001029135976'; // SmArt.Point
  const url = `https://2gis.kz/almaty/firm/${firmId}`;
  
  console.log(`Navigating to ${url}`);
  await page.goto(url, { waitUntil: 'networkidle2' });
  
  // Click on "Инфо" tab if needed, but usually it's open by default
  // Sometimes we need to click "Показать телефон"
  
  const data = await page.evaluate(() => {
     const result = {
         phones: [],
         socials: [],
         schedule: [],
         amenities: [],
         prices: []
     };
     
     // 2gis uses obfuscated classes like "_1rehek", we need to look for specific texts or structures
     // 1. Socials and links (a tags with href containing instagram, facebook, or target="_blank")
     document.querySelectorAll('a[target="_blank"]').forEach(a => {
         const href = a.href;
         if (href && (href.includes('instagram.com') || href.includes('t.me') || href.includes('wa.me') || !href.includes('2gis'))) {
             result.socials.push(href);
         }
     });
     
     // 2. Schedule
     // Usually there is a "Время работы" section.
     // Hard to get without clicking, but let's just grab text blocks
     const allDivs = Array.from(document.querySelectorAll('div'));
     allDivs.forEach(d => {
         const text = d.innerText;
         if (!text) return;
         if (text.includes('Удобства') && text.length < 200) {
             result.amenities.push(text);
         }
         if (text.includes('Цены') || text.includes('мес') || text.includes('день') || text.includes('₸')) {
             if (text.length < 100) {
                 result.prices.push(text);
             }
         }
         if (text.includes('Сегодня') && text.includes(':')) {
             if (text.length < 100) {
                 result.schedule.push(text);
             }
         }
     });
     
     return result;
  });

  console.log('Extracted Data:', data);
  
  await browser.close();
})();
