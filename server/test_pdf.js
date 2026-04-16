import puppeteer from 'puppeteer';

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setContent('<h1>Test</h1>', { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format: 'A4' });
    console.log('PDF Generated size:', pdf.length);
    await browser.close();
  } catch (err) {
    console.error('Puppeteer failure:', err);
  }
})();
