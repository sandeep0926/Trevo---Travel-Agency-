import { Router } from 'express'

const router = Router()

/**
 * POST /api/itinerary/generate
 * Generates a personalized travel itinerary using an AI provider.
 *
 * Body: { destination, days, start_date, budget, travel_type, interests, pace }
 *
 * To enable real AI responses, set one of these in server/.env:
 *   OPENAI_API_KEY=sk-...
 *   GEMINI_API_KEY=...
 *
 * Without a key, returns a realistic mock itinerary so the UI always works.
 */
router.post('/generate', async (req, res) => {
  const { destination, days, start_date, budget, travel_type, interests, pace, origin, dietary } = req.body

  if (!destination || !days) {
    return res.status(400).json({ message: 'destination and days are required' })
  }

  const prompt = buildPrompt({ destination, days, start_date, budget, travel_type, interests, pace, origin, dietary })

  try {
    let result

    if (process.env.GROQ_API_KEY || process.env.GROK_API_KEY) {
      result = await callGroq(prompt)
    } else if (process.env.OPENAI_API_KEY) {
      result = await callOpenAI(prompt)
    } else if (process.env.GEMINI_API_KEY) {
      result = await callGemini(prompt)
    } else {
      result = buildMock({ destination, days, budget, travel_type })
    }

    return res.json(result)
  } catch (err) {
    console.error('Itinerary generation error:', err.message)
    return res.status(500).json({ message: 'Failed to generate itinerary', error: err.message })
  }
})

/**
 * POST /api/itinerary/modify
 * Modifies an existing travel itinerary based on user instructions.
 *
 * Body: { currentItinerary, prompt }
 */
router.post('/modify', async (req, res) => {
  const { currentItinerary, prompt: userPrompt } = req.body

  if (!currentItinerary || !userPrompt) {
    return res.status(400).json({ message: 'currentItinerary and prompt are required' })
  }

  const prompt = buildModifyPrompt({ currentItinerary, prompt: userPrompt })

  try {
    let result

    if (process.env.GROQ_API_KEY || process.env.GROK_API_KEY) {
      result = await callGroq(prompt)
    } else if (process.env.OPENAI_API_KEY) {
      result = await callOpenAI(prompt)
    } else if (process.env.GEMINI_API_KEY) {
      result = await callGemini(prompt)
    } else {
      // Mock modification
      result = { ...currentItinerary, tips: [...(currentItinerary.tips || []), `(Mock modification based on: "${userPrompt}")`] }
    }

    return res.json(result)
  } catch (err) {
    console.error('Itinerary modification error:', err.message)
    return res.status(500).json({ message: 'Failed to modify itinerary', error: err.message })
  }
})

/* ── Prompt builder ─────────────────────────────────────────────────────────── */
function buildPrompt({ destination, days, start_date, budget, travel_type, interests, pace, origin, dietary }) {
  return `You are a professional travel planner AI.
Your task is to generate a highly personalized and realistic travel itinerary.

User Details:
- Travelling From (Origin): ${origin || 'Not specified'}
- Destination: ${destination}
- Duration: ${days} days
- Start Date: ${start_date || 'flexible'}
- Total Budget: ${budget ? `₹${budget} (Indian Rupees)` : 'moderate'}
- Travel Type: ${travel_type || 'couple'}
- Dietary Preferences: ${dietary || 'Any'}
- Interests: ${interests || 'sightseeing, food, culture'}
- Pace: ${pace || 'moderate'}

Instructions:
1. Create a day-by-day itinerary, factoring in travel time from the Origin (if provided).
2. Each day must include Morning, Afternoon, Evening plans with real place names, short engaging descriptions, estimated cost, and time required.
3. Ensure travel time between places is realistic.
4. EXACT FINANCIAL CONSTRAINT: The user has provided a Strict Total Budget of ${budget ? `₹${budget}` : 'moderate'}. Act as a precise financial planner: the SUM of ALL activity costs, estimated food costs, and hotel prices MUST perfectly fit within this exact budget constraint in Indian Rupees (INR). Convert local destination currency to INR.
5. STRICT DIETARY CONSTRAINT: All local food suggestions MUST strictly align with the user's Dietary Preferences: ${dietary || 'Any'}.
6. CURRENCY REQUIREMENT: ALL costs generated in the JSON MUST be explicitly in Indian Rupees (INR). Format every cost output with the rupee symbol, exactly like this: "₹2,500". Never output local currencies like IDR, AED, Euro, USD etc.
7. Make the experience premium and well-structured while respecting the absolute financial limit.

Also include:
- Recommended areas to stay
- 3 hotel options (with estimated nightly prices) that mathematically fit within the user's strict budget cap.
- Local food suggestions (matching dietary preference)
- Travel tips

IMPORTANT: Return ONLY valid JSON. No extra text. No markdown.

Output Format:
{
  "destination": "",
  "days": 0,
  "itinerary": [
    {
      "day": 1,
      "activities": {
        "morning": { "title": "", "description": "", "time_required": "", "cost": "" },
        "afternoon": { "title": "", "description": "", "time_required": "", "cost": "" },
        "evening": { "title": "", "description": "", "time_required": "", "cost": "" }
      }
    }
  ],
  "hotels": {
    "budget": [{ "name": "", "price_per_night": "", "area": "" }],
    "mid_range": [{ "name": "", "price_per_night": "", "area": "" }],
    "luxury": [{ "name": "", "price_per_night": "", "area": "" }]
  },
  "food": [{ "name": "", "type": "", "must_try": "" }],
  "tips": []
}`
}

/* ── Modify Prompt builder ─────────────────────────────────────────────────────────── */
function buildModifyPrompt({ currentItinerary, prompt }) {
  return `You are a professional travel planner AI.
The user has an existing travel itinerary and wants to make some modifications.

Original Itinerary JSON:
${JSON.stringify(currentItinerary, null, 2)}

User's requested changes: "${prompt}"

Instructions:
1. Modify the Original Itinerary JSON based exactly on the user's requested changes.
2. If they ask to add/remove days, adjust the "days" count and the "itinerary" array of days accordingly.
3. Keep the exact same JSON format as the original.
4. Ensure all new activity costs or hotel prices remain in Indian Rupees (INR) with the ₹ symbol.
5. Do NOT change parts of the itinerary that the user did not ask to change unless absolutely necessary to accommodate their request.

IMPORTANT: Return ONLY valid JSON. No extra text. No markdown.

Output Format:
{
  "destination": "",
  "days": 0,
  "itinerary": [
    {
      "day": 1,
      "activities": {
        "morning": { "title": "", "description": "", "time_required": "", "cost": "" },
        "afternoon": { "title": "", "description": "", "time_required": "", "cost": "" },
        "evening": { "title": "", "description": "", "time_required": "", "cost": "" }
      }
    }
  ],
  "hotels": {
    "budget": [{ "name": "", "price_per_night": "", "area": "" }],
    "mid_range": [{ "name": "", "price_per_night": "", "area": "" }],
    "luxury": [{ "name": "", "price_per_night": "", "area": "" }]
  },
  "food": [{ "name": "", "type": "", "must_try": "" }],
  "tips": []
}`
}

/* ── Helper to clean and parse JSON ─────────────────────────────────────────── */
function parseJSONResponse(text) {
  const fenceStart = new RegExp('^' + '`'.repeat(3) + '[a-z]*\\s*', 'i')
  const fenceEnd = new RegExp('`'.repeat(3) + '\\s*$', 'i')
  const clean = text.replace(fenceStart, '').replace(fenceEnd, '').trim()
  return JSON.parse(clean)
}

/* ── Groq caller (groq.com — OpenAI-compatible, very fast) ─────────────────── */
async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY || process.env.GROK_API_KEY;
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a professional travel planner. Always respond with valid JSON only — no markdown, no extra text, no code fences.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || `Groq API error: ${res.status}`)
  const text = data.choices[0].message.content.trim()
  return parseJSONResponse(text)
}

/* ── OpenAI caller ──────────────────────────────────────────────────────────── */
async function callOpenAI(prompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 3000,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'OpenAI error')
  const text = data.choices[0].message.content.trim()
  return parseJSONResponse(text)
}

/* ── Gemini caller ──────────────────────────────────────────────────────────── */
async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Gemini error')
  const text = data.candidates[0].content.parts[0].text.trim()
  return parseJSONResponse(text)
}

/* ── Mock fallback ──────────────────────────────────────────────────────────── */
function buildMock({ destination, days, budget, travel_type }) {
  const dest = destination || 'Maldives'
  const numDays = Math.min(parseInt(days) || 3, 7)

  const dayTemplates = [
    {
      morning: { title: `Arrival & Check-in at ${dest}`, description: `Land at the airport and transfer to your resort. Freshen up and enjoy a welcome drink by the pool.`, time_required: '3 hours', cost: '₹0 (included)' },
      afternoon: { title: 'Explore the Local Area', description: `Stroll through the main market, pick up local snacks, and get oriented with the neighbourhood.`, time_required: '2 hours', cost: '₹500–₹1,000' },
      evening: { title: 'Sunset Dinner at Beachfront Restaurant', description: `Watch the golden hour over the water while enjoying fresh seafood and local specialties.`, time_required: '2.5 hours', cost: '₹1,500–₹2,500' },
    },
    {
      morning: { title: 'Guided Cultural Tour', description: `Visit the most iconic heritage sites with a local guide. Learn about the history and traditions of ${dest}.`, time_required: '3 hours', cost: '₹800–₹1,200' },
      afternoon: { title: 'Lunch & Leisure', description: `Enjoy a relaxed lunch at a highly-rated local restaurant, then spend the afternoon at your own pace.`, time_required: '3 hours', cost: '₹600–₹1,000' },
      evening: { title: 'Night Market & Local Entertainment', description: `Explore the vibrant night market, sample street food, and catch a local cultural performance.`, time_required: '2 hours', cost: '₹300–₹700' },
    },
    {
      morning: { title: 'Adventure Activity', description: `Start the day with an exciting outdoor activity — snorkeling, hiking, or a boat tour depending on the destination.`, time_required: '4 hours', cost: '₹1,500–₹3,000' },
      afternoon: { title: 'Spa & Relaxation', description: `Unwind with a traditional massage or spa treatment at a premium wellness centre.`, time_required: '2 hours', cost: '₹2,000–₹4,000' },
      evening: { title: 'Fine Dining Experience', description: `Reserve a table at the most celebrated restaurant in ${dest} for a memorable farewell dinner.`, time_required: '2.5 hours', cost: '₹2,500–₹5,000' },
    },
  ]

  const itinerary = Array.from({ length: numDays }, (_, i) => ({
    day: i + 1,
    activities: dayTemplates[i % dayTemplates.length],
  }))

  return {
    destination: dest,
    days: numDays,
    itinerary,
    hotels: {
      budget: [{ name: `${dest} Budget Inn`, price_per_night: '₹2,500–₹4,000', area: 'City Centre' }],
      mid_range: [{ name: `${dest} Comfort Suites`, price_per_night: '₹6,000–₹10,000', area: 'Near Main Attractions' }],
      luxury: [{ name: `The Grand ${dest} Resort`, price_per_night: '₹18,000–₹35,000', area: 'Beachfront / Premium Zone' }],
    },
    food: [
      { name: 'Local Street Food Market', type: 'Street Food', must_try: 'Regional specialties and fresh snacks' },
      { name: 'Beachfront Seafood Shack', type: 'Seafood', must_try: 'Grilled fish and coconut curry' },
      { name: 'Rooftop Fine Dining', type: 'Fine Dining', must_try: 'Chef\'s tasting menu with local ingredients' },
    ],
    tips: [
      'Book hotels and activities at least 2 weeks in advance during peak season.',
      'Carry local currency for street markets — cards not always accepted.',
      'Respect local customs and dress codes at religious sites.',
      'Download offline maps before you travel.',
      'Contact Trevos on WhatsApp for any on-trip assistance.',
    ],
    _mock: !process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY,
  }
}

export default router
