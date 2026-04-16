import { Router } from 'express'
import Package from '../models/Package.js'

const router = Router()

/* ── Helper: call AI provider ─────────────────────────────────────────────── */
async function callAI(messages, { temperature = 0.7, maxTokens = 4000 } = {}) {
  if (process.env.GROQ_API_KEY || process.env.GROK_API_KEY) {
    const apiKey = process.env.GROQ_API_KEY || process.env.GROK_API_KEY
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages, temperature, max_tokens: maxTokens })
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error?.message || 'Groq error')
    return data.choices[0].message.content
  }

  if (process.env.OPENAI_API_KEY) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages, temperature, max_tokens: maxTokens })
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error?.message || 'OpenAI error')
    return data.choices[0].message.content
  }

  return null // no key
}

/* ── Helper: parse JSON from AI ───────────────────────────────────────────── */
function parseJSONSafe(text) {
  try {
    const clean = text.replace(/^```[a-z]*\s*/i, '').replace(/```\s*$/i, '').trim()
    return JSON.parse(clean)
  } catch {
    return null
  }
}

/**
 * POST /api/chat
 * Body: { messages: [{ role: 'user' | 'assistant', content: '...' }], activeItinerary?: object }
 * Returns an AI response acting as the Trevos Travel Concierge.
 */
router.post('/', async (req, res) => {
  const { messages, activeItinerary } = req.body

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ message: 'Messages array is required' })
  }

  try {
    // 1. Fetch available hit tour packages to recommend
    const packages = await Package.find({ isAvailable: true, deletedAt: null })
      .select('title destination price description type averageRating images')
      .limit(15)
      .lean()

    const packageContext = packages.length > 0
      ? `Here are our CURRENTLY AVAILABLE travel packages:\n\n${packages.map(p => `ID: ${p._id}\n[${p.type.toUpperCase()}] **${p.title}** to ${p.destination || 'Various'} | Price: ₹${p.price.toLocaleString('en-IN')} | Rating: ${p.averageRating} star\n  Description: ${p.description}`).join('\n\n')}
      
IMPORTANT RULE: YOU CAN ONLY RECOMMEND OR METION PACKAGES FROM THIS LIST EXACTLY AS WRITTEN ABOVE. If a user asks for a package not on the list, politely tell them we don't currently have active packages there, but you can help them plan a custom itinerary instead.

IF YOU RECOMMEND A PACKAGE, YOU MUST INJECT ITS ID using the exact format: [PKG: <ID>]. For example, "I highly recommend the Bali escape! [PKG: 63f1...]". This is critical so the UI can draw a luxury card widget for it!`
      : 'Currently, there are no predefined packages available in the database. Tell the user you can help them build a custom itinerary using the AI planner instead.'

    // Build itinerary context if an active plan exists
    let itineraryContext = ''
    if (activeItinerary && activeItinerary.destination) {
      itineraryContext = `\n\nIMPORTANT — ACTIVE ITINERARY CONTEXT:
The user has an AI-generated travel itinerary that is currently active. Here is a summary:
- Destination: ${activeItinerary.destination}
- Duration: ${activeItinerary.days} days
- Days planned: ${activeItinerary.itinerary?.length || 0}
- Hotels included: ${activeItinerary.hotels ? 'Yes' : 'No'}
- Food picks included: ${activeItinerary.food?.length || 0}

If the user asks to CHANGE, MODIFY, UPDATE, or ADJUST anything about their itinerary (activities, hotels, budget, days, food, etc.), tell them you can absolutely help! Explain what you would change and ask them to confirm. Then instruct them to click the "✨ Apply Changes" button that will appear — or they can describe more changes.

If the user wants to modify their plan, include the marker [ITINERARY_MODIFY] at the very END of your message. This signals the UI to show an "Apply Changes" button. Do NOT include this marker for general questions unrelated to itinerary changes.`
    }

    // 2. Build the system prompt
    const systemPrompt = {
      role: 'system',
      content: `You are the Trevos AI Travel Concierge. You are a highly professional, luxury-focused, and friendly travel expert.
Your goal is to chat with the user, understand their travel interests (e.g. food, adventure, wellness, solo vs family), and RECOMMEND the best available packages from our company.

${packageContext}
${itineraryContext}

If the user asks about packages, recommend 1 to 3 packages that match their interests and explain why! Mention the realistic prices.
Do not hallucinate packages we don't have.
Format your responses using clean, simple markdown, and use emojis tastefully to give a premium feel.`
    };

    const conversation = [systemPrompt, ...messages.slice(-6)] // keep last 6 messages

    // 3. Make the API call
    let reply = await callAI(conversation)
    if (!reply) {
      reply = "Hello! I am the Trevos Concierge. Please add an API key (Groq or OpenAI) to server/.env so I can intelligently recommend you some amazing packages!"
    }

    res.json({ reply, packages })

  } catch (err) {
    console.error('Chat error:', err.message)
    res.status(500).json({ message: 'Failed to chat', error: err.message })
  }
})

/**
 * POST /api/chat/modify-itinerary
 * Body: { currentItinerary, modificationRequest, chatHistory }
 *
 * Takes the full active itinerary + the user's modification request described
 * conversationally in the chatbot and returns the updated itinerary JSON.
 */
router.post('/modify-itinerary', async (req, res) => {
  const { currentItinerary, modificationRequest, chatHistory } = req.body

  if (!currentItinerary || !modificationRequest) {
    return res.status(400).json({ message: 'currentItinerary and modificationRequest are required' })
  }

  try {
    const systemPrompt = {
      role: 'system',
      content: `You are a professional travel planner AI.
The user has an existing travel itinerary and wants to make modifications through a conversational chat.

Original Itinerary JSON:
${JSON.stringify(currentItinerary, null, 2)}

Instructions:
1. Modify the Original Itinerary JSON based on the user's most recent conversation and modification request.
2. If they ask to add/remove days, adjust the "days" count and the "itinerary" array accordingly.
3. Keep the exact same JSON format as the original.
4. Ensure all new activity costs or hotel prices remain in Indian Rupees (INR) with the ₹ symbol.
5. Do NOT change parts of the itinerary that the user did not ask to change unless absolutely necessary.
6. Return ONLY valid JSON. No extra text. No markdown. No code fences.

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

    // Include last few chat messages for context
    const recentChat = (chatHistory || []).slice(-4).map(m => ({
      role: m.role,
      content: m.content
    }))

    const messages = [
      systemPrompt,
      ...recentChat,
      { role: 'user', content: `Please apply this modification to my itinerary: "${modificationRequest}"` }
    ]

    const reply = await callAI(messages, { temperature: 0.6, maxTokens: 5000 })

    if (!reply) {
      // Mock fallback when no API key
      const mock = {
        ...currentItinerary,
        tips: [...(currentItinerary.tips || []), `(Chatbot modification: "${modificationRequest}")`]
      }
      return res.json({ itinerary: mock, summary: `Applied: ${modificationRequest}` })
    }

    const parsed = parseJSONSafe(reply)
    if (!parsed) {
      throw new Error('AI returned invalid JSON for itinerary modification')
    }

    res.json({ itinerary: parsed, summary: `Applied: ${modificationRequest}` })

  } catch (err) {
    console.error('Chat itinerary modify error:', err.message)
    res.status(500).json({ message: 'Failed to modify itinerary via chat', error: err.message })
  }
})

export default router
