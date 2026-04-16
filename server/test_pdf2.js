import puppeteer from 'puppeteer';

function buildHTML(data) {
  const MAROON = '#351823'
  const AMBER  = '#f59e0b'

  const periodDot = { morning: '#f59e0b', afternoon: '#f97316', evening: '#6366f1' }

  const daysHTML = (data.itinerary || []).map((day) => {
    const acts = ['morning', 'afternoon', 'evening'].map((p) => {
      const a = day.activities?.[p]
      if (!a) return ''
      return `
        <div style="flex:1;padding:14px 16px;border-right:1px solid #f3f4f6;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
            <div style="width:8px;height:8px;border-radius:50%;background:${periodDot[p]};flex-shrink:0"></div>
            <span style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:#9ca3af">${p}</span>
          </div>
          <div style="font-weight:800;font-size:12px;color:#111;margin-bottom:5px;line-height:1.3">${a.title || ''}</div>
          <div style="font-size:10px;color:#6b7280;line-height:1.5;margin-bottom:8px">${a.description || ''}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span style="font-size:9px;color:#9ca3af;background:#f9fafb;border:1px solid #e5e7eb;border-radius:20px;padding:2px 8px">${a.time_required || ''}</span>
            <span style="font-size:9px;color:#9ca3af;background:#f9fafb;border:1px solid #e5e7eb;border-radius:20px;padding:2px 8px">${a.cost || ''}</span>
          </div>
        </div>`
    }).join('')

    return `
      <div style="background:#fff;border-radius:16px;border:1px solid #e5e7eb;overflow:hidden;margin-bottom:14px;box-shadow:0 1px 8px rgba(0,0,0,0.04)">
        <div style="background:${MAROON};padding:12px 18px;display:flex;align-items:center;gap:12px">
          <div style="width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,0.15);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:#fff;flex-shrink:0">${day.day}</div>
          <div style="font-weight:800;font-size:13px;color:#fff">Day ${day.day}</div>
          <div style="margin-left:auto;font-size:9px;color:rgba(255,255,255,0.45)">3 activities</div>
        </div>
        <div style="display:flex">${acts}</div>
      </div>`
  }).join('')

  const hotelsHTML = data.hotels ? `
    <div style="margin-bottom:28px">
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.15em;color:${MAROON};margin-bottom:4px">Where to Stay</div>
      <div style="font-family:Georgia,serif;font-size:18px;font-weight:900;color:#111;margin-bottom:14px">Recommended Hotels</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
        ${[['Budget','budget','#10b981'],['Mid-Range','mid_range','#3b82f6'],['Luxury','luxury','#d97706']].map(([label,key,accent]) => `
          <div style="background:#fff;border-radius:14px;border:1px solid #e5e7eb;overflow:hidden">
            <div style="height:4px;background:${accent}"></div>
            <div style="padding:14px">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">
                <div style="width:8px;height:8px;border-radius:50%;background:${accent}"></div>
                <span style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:#9ca3af">${label}</span>
              </div>
              ${(data.hotels[key] || []).map((h) => `
                <div style="margin-bottom:8px">
                  <div style="font-weight:700;font-size:11px;color:#111">${h.name || ''}</div>
                  <div style="font-size:9px;color:#9ca3af;margin-top:2px">${h.area || ''}</div>
                  <div style="font-weight:900;font-size:11px;color:${accent};margin-top:3px">${h.price_per_night || ''}</div>
                </div>`).join('')}
            </div>
          </div>`).join('')}
      </div>
    </div>` : ''

  const tipsHTML = data.tips?.length ? `
    <div style="margin-bottom:28px">
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.15em;color:${MAROON};margin-bottom:4px">Expert Advice</div>
      <div style="font-family:Georgia,serif;font-size:18px;font-weight:900;color:#111;margin-bottom:14px">Travel Tips</div>
      ${data.tips.map((tip, i) => `
        <div style="display:flex;align-items:flex-start;gap:10px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px 14px;margin-bottom:8px">
          <div style="width:20px;height:20px;border-radius:50%;background:${MAROON};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;color:#fff;flex-shrink:0">${i+1}</div>
          <div style="font-size:11px;color:#4b5563;line-height:1.5">${tip}</div>
        </div>`).join('')}
    </div>` : ''

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, 'Segoe UI', sans-serif; background: #f8f7f4; color: #111; -webkit-print-color-adjust: exact; }
    @page { margin: 0; }
  </style>
</head>
<body>

  <!-- COVER HEADER -->
  <div style="background:${MAROON};padding:40px 48px 36px;position:relative;overflow:hidden">
    <div style="position:absolute;top:-40px;right:-40px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,0.04)"></div>
    <div style="position:absolute;bottom:-60px;left:20%;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,0.03)"></div>
    <div style="position:relative">
      <!-- Logo row -->
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:32px">
        <div style="font-size:18px;font-weight:800;color:#fff;letter-spacing:0.2em;text-transform:uppercase">TREVOS</div>
        <div style="height:1px;flex:1;background:rgba(255,255,255,0.2)"></div>
        <div style="font-size:9px;color:rgba(255,255,255,0.45);letter-spacing:0.15em;text-transform:uppercase">AI Travel Planner</div>
      </div>
      <!-- Destination -->
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.2em;color:rgba(255,255,255,0.45);margin-bottom:6px">Your Personalised Itinerary</div>
      <div style="font-family:Georgia,serif;font-size:38px;font-weight:900;color:#fff;line-height:1.05;margin-bottom:8px">${data.destination}</div>
      <div style="font-size:13px;color:rgba(255,255,255,0.55)">${data.days}-Day Premium Travel Plan</div>
      <!-- Stats row -->
      <div style="display:flex;gap:24px;margin-top:24px">
        ${[['Days', data.days], ['Activities', (data.itinerary?.length || 0) * 3], ['Hotels', '3 options']].map(([l,v]) => `
          <div>
            <div style="font-size:18px;font-weight:900;color:#fff">${v}</div>
            <div style="font-size:9px;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:0.1em;margin-top:2px">${l}</div>
          </div>`).join('<div style="width:1px;background:rgba(255,255,255,0.15)"></div>')}
      </div>
    </div>
  </div>

  <!-- CONTENT -->
  <div style="padding:32px 48px">

    <!-- Itinerary heading -->
    <div style="margin-bottom:20px">
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.15em;color:${MAROON};margin-bottom:4px">Day-by-Day Plan</div>
      <div style="font-family:Georgia,serif;font-size:22px;font-weight:900;color:#111">Your Itinerary</div>
    </div>

    ${daysHTML}
    ${hotelsHTML}
    ${tipsHTML}

    <!-- CTA footer -->
    <div style="background:${MAROON};border-radius:20px;padding:28px 32px;text-align:center;margin-top:8px">
      <div style="font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.2em;color:rgba(255,255,255,0.4);margin-bottom:6px">Ready to Book?</div>
      <div style="font-family:Georgia,serif;font-size:22px;font-weight:900;color:#fff;margin-bottom:6px">Love this itinerary?</div>
      <div style="font-size:11px;color:rgba(255,255,255,0.55);margin-bottom:16px">Contact Trevos to book hotels, transfers & activities</div>
      <div style="display:inline-block;background:#fff;color:${MAROON};font-weight:900;font-size:12px;padding:10px 24px;border-radius:10px">
        WhatsApp: +91 96646 38831 &nbsp;|&nbsp; hello@trevos.in
      </div>
    </div>

    <!-- Footer -->
    <div style="margin-top:20px;text-align:center;font-size:9px;color:#9ca3af">
      Generated by Trevos AI · trevos.in · This is an estimated itinerary. Prices may vary.
    </div>
  </div>

</body>
</html>`
}

const data = { destination: 'Test', days: 3, itinerary: [], hotels: {}, tips: [] };

(async () => {
  try {
    const html = buildHTML(data);
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format: 'A4' });
    console.log('PDF Generated size:', pdf.length);
    await browser.close();
  } catch (err) {
    console.error('Puppeteer failure:', err);
  }
})();
