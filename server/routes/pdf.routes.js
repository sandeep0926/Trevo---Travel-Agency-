import { Router } from 'express'
import puppeteer from 'puppeteer'

const router = Router()

/**
 * POST /api/pdf/itinerary
 * Body: the full itinerary JSON from /api/itinerary/generate
 * Returns: PDF file (application/pdf)
 */
router.post('/itinerary', async (req, res) => {
  const data = req.body
  if (!data?.destination) return res.status(400).json({ message: 'Itinerary data required' })

  try {
    const html = buildHTML(data)
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdf = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } })
    await browser.close()

    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="Trevos-${data.destination}-Itinerary.pdf"` })
    res.send(pdf)
  } catch (err) {
    console.error('PDF error:', err.message)
    res.status(500).json({ message: 'PDF generation failed', error: err.message })
  }
})

/* ── HTML Luxury Template ──────────────────────────────────────────────────── */
function buildHTML(data) {
  const MAROON = '#351823'
  const COPPER = '#c48f65' // Luxury copper/gold accent
  const TEXT = '#2d2d2d'
  const BG = '#faf9f6' // Elegant paper white

  const logoSVG = `
    <svg width="40" height="34" viewBox="0 0 40 34" fill="none" style="flex-shrink: 0">
      <polyline points="2,30 12,10 19,22" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
      <polyline points="21,22 28,10 38,30" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
      <polyline points="8,30 20,4 32,30" stroke="white" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
      <line x1="17" y1="9.5" x2="23" y2="9.5" stroke="white" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="2" y1="30" x2="38" y2="30" stroke="rgba(255,255,255,0.25)" stroke-width="1" stroke-linecap="round"/>
      <g transform="translate(34,5) rotate(40)">
        <line x1="0" y1="-3" x2="0" y2="3" stroke="white" stroke-width="1.2" stroke-linecap="round"/>
        <line x1="-3" y1="0.5" x2="3" y2="0.5" stroke="white" stroke-width="1" stroke-linecap="round"/>
        <line x1="-1.5" y1="2.2" x2="1.5" y2="2.2" stroke="white" stroke-width="0.9" stroke-linecap="round"/>
      </g>
    </svg>
  `;

  const daysHTML = (data.itinerary || []).map((day) => {
    const acts = ['morning', 'afternoon', 'evening'].map((p) => {
      const a = day.activities?.[p]
      if (!a) return ''
      return `
        <div style="flex:1;padding:20px 24px;border-right:1px solid rgba(0,0,0,0.06);min-width:0;position:relative">
          <div style="position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(to right, ${COPPER}, transparent);opacity:0.2"></div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
            <div style="width:6px;height:6px;transform:rotate(45deg);background:${COPPER};flex-shrink:0"></div>
            <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.18em;color:${COPPER}">${p}</span>
          </div>
          <div style="font-family:Georgia,serif;font-weight:700;font-size:15px;color:${TEXT};margin-bottom:8px;line-height:1.2">${a.title || ''}</div>
          <div style="font-size:11px;color:#6b7280;line-height:1.6;margin-bottom:14px;font-weight:400">${a.description || ''}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span style="font-size:9px;color:#9ca3af;border-bottom:1px solid #e5e7eb;padding-bottom:2px;letter-spacing:0.05em;text-transform:uppercase">${a.time_required || ''}</span>
            <span style="font-size:9px;color:${TEXT};border-bottom:1px solid ${COPPER};padding-bottom:2px;letter-spacing:0.05em;font-weight:700">${a.cost || ''}</span>
          </div>
        </div>`
    }).join('')

    return `
      <div style="background:#fff;border-radius:0px;border:1px solid rgba(0,0,0,0.08);margin-bottom:24px;box-shadow:0 10px 40px rgba(0,0,0,0.03)">
        <div style="background:#fff;border-bottom:1px solid rgba(0,0,0,0.08);padding:16px 24px;display:flex;align-items:center;gap:14px">
          <div style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:${MAROON};line-height:1">Day ${day.day}</div>
          <div style="width:1px;height:16px;background:rgba(0,0,0,0.1)"></div>
          <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.15em;color:#9ca3af">Curated Experiences</div>
        </div>
        <div style="display:flex;background:#fff">${acts}</div>
      </div>`
  }).join('')

  const hotelsHTML = data.hotels ? `
    <div style="margin-bottom:32px;page-break-inside:avoid">
      <div style="text-align:center;margin-bottom:24px">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:${COPPER};margin-bottom:6px">Accommodation</div>
        <div style="font-family:Georgia,serif;font-size:24px;color:${MAROON};font-style:italic">Recommended Hotels</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
        ${[['Budget','budget'],['Mid-Range','mid_range'],['Luxury','luxury']].map(([label,key]) => `
          <div style="background:#fff;border:1px solid rgba(0,0,0,0.08);padding:24px;text-align:center">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.15em;color:#9ca3af;margin-bottom:16px;border-bottom:1px solid rgba(0,0,0,0.05);padding-bottom:10px">${label}</div>
            ${(data.hotels[key] || []).map((h) => `
              <div style="margin-bottom:16px;last-child:margin-bottom:0">
                <div style="font-family:Georgia,serif;font-weight:700;font-size:14px;color:${TEXT};line-height:1.2">${h.name || ''}</div>
                <div style="font-size:10px;color:#9ca3af;margin-top:6px;font-style:italic">${h.area || ''}</div>
                <div style="font-weight:700;font-size:11px;color:${COPPER};margin-top:8px;letter-spacing:0.05em">${h.price_per_night || ''}</div>
              </div>`).join('')}
          </div>`).join('')}
      </div>
    </div>` : ''

  const tipsHTML = data.tips?.length ? `
    <div style="margin-bottom:16px;background:${MAROON};color:#fff;padding:32px;page-break-inside:avoid">
      <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:${COPPER};margin-bottom:8px">Insider Advice</div>
      <div style="font-family:Georgia,serif;font-size:22px;color:#fff;font-style:italic;margin-bottom:20px">Essential Travel Tips</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        ${data.tips.map((tip) => `
          <div style="display:flex;align-items:flex-start;gap:12px">
            <div style="width:4px;height:4px;transform:rotate(45deg);background:${COPPER};flex-shrink:0;margin-top:6px"></div>
            <div style="font-size:11px;color:rgba(255,255,255,0.8);line-height:1.6;font-weight:300">${tip}</div>
          </div>`).join('')}
      </div>
    </div>` : ''

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Inter:wght@300;400;600;700&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; background: ${BG}; color: ${TEXT}; -webkit-print-color-adjust: exact; }
    @page { margin: 0; size: A4 portrait; }
  </style>
</head>
<body>

  <!-- COVER PAGE HEADER -->
  <div style="background:${MAROON};padding:50px 60px 50px;position:relative;overflow:hidden;border-bottom:4px solid ${COPPER}">
    <!-- Decorative background elements -->
    <div style="position:absolute;top:-50px;right:-50px;width:300px;height:300px;border:1px solid rgba(255,255,255,0.05);transform:rotate(45deg);"></div>
    <div style="position:absolute;bottom:-80px;left:10%;width:200px;height:200px;border:1px solid rgba(255,255,255,0.05);transform:rotate(45deg);"></div>
    
    <div style="position:relative;z-index:10">
      <!-- Luxury Brand Row -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:40px">
        <div style="display:flex;align-items:center;gap:16px">
          ${logoSVG}
          <div style="display:flex;flex-direction:column;gap:6px">
            <span style="font-family:'Inter',sans-serif;font-size:24px;font-weight:700;color:#fff;letter-spacing:0.25em;line-height:1;text-transform:uppercase">TREVOS</span>
            <div style="height:1px;width:100%;background:rgba(255,255,255,0.45)"></div>
          </div>
        </div>
        <div style="text-align:right">
          <div style="font-size:9px;color:${COPPER};letter-spacing:0.2em;text-transform:uppercase;margin-bottom:4px">Bespoke Travel Plan</div>
          <div style="font-size:10px;color:rgba(255,255,255,0.5)">AI-Curated Collection</div>
        </div>
      </div>
      
      <!-- Primary Title -->
      <div style="border-left:1px solid ${COPPER};padding-left:24px">
        <div style="font-family:Georgia,serif;font-style:italic;font-size:16px;color:${COPPER};margin-bottom:8px">Your Journey To</div>
        <div style="font-family:Georgia,serif;font-size:46px;font-weight:400;color:#fff;line-height:1.1;letter-spacing:0.02em;margin-bottom:12px;text-transform:capitalize">${data.destination}</div>
        <div style="font-size:11px;font-weight:300;color:rgba(255,255,255,0.7);letter-spacing:0.1em;text-transform:uppercase">${data.days} Days of Extraordinary Experiences</div>
      </div>
    </div>
  </div>

  <!-- CONTENT -->
  <div style="padding:40px 60px">
    
    <!-- Itinerary Title -->
    <div style="text-align:center;margin-bottom:32px;position:relative">
      <div style="position:absolute;top:50%;left:0;right:0;height:1px;background:rgba(0,0,0,0.1);z-index:1"></div>
      <div style="display:inline-block;background:${BG};padding:0 24px;position:relative;z-index:2">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.2em;color:${COPPER};margin-bottom:4px">The Itinerary</div>
        <div style="font-family:Georgia,serif;font-size:26px;color:${MAROON};font-style:italic">Day-by-Day View</div>
      </div>
    </div>

    ${daysHTML}
    ${hotelsHTML}
    ${tipsHTML}

    <!-- CTA & Footer -->
    <div style="text-align:center;margin-top:40px;padding-top:32px;border-top:1px solid rgba(0,0,0,0.1)">
      <div style="font-family:Georgia,serif;font-size:20px;color:${MAROON};font-style:italic;margin-bottom:12px">Ready to embark on this journey?</div>
      <div style="font-size:11px;color:${TEXT};margin-bottom:16px;font-weight:300;letter-spacing:0.05em">Allow our concierges to seamlessly arrange your bookings and reservations.</div>
      <div style="display:inline-block;border:1px solid ${COPPER};color:${MAROON};font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:0.15em;padding:12px 32px">
        WhatsApp: +91 96646 38831 &nbsp;&nbsp;|&nbsp;&nbsp; concierge@trevos.in
      </div>
      <div style="margin-top:24px;font-size:8px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.2em">
        Powered by Trevos AI Architecture · © ${new Date().getFullYear()} Trevos Bespoke
      </div>
    </div>
  </div>

</body>
</html>`
}

export default router
