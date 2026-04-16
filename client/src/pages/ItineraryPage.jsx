import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api.js'
import { waUrl } from '../lib/whatsapp.js'
import SEOHead from '../components/SEOHead.jsx'

/* ─── Constants ─────────────────────────────────────────────────────────────── */
const SUGGESTIONS = ['Maldives', 'Bali', 'Dubai', 'Santorini', 'Kyoto', 'Paris', 'Swiss Alps', 'Rajasthan', 'Thailand', 'New Zealand']
const TRAVEL_TYPES = [
  { id: 'Solo',
    desc: 'Just me',
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  },
  { id: 'Couple',
    desc: 'Two of us',
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  },
  { id: 'Family',
    desc: 'With kids',
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="19" cy="17" r="2"/></svg>
  },
  { id: 'Friends',
    desc: 'Group trip',
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  },
]
const PACES = [
  { id: 'Relaxed',  desc: 'Slow & easy',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  },
  { id: 'Moderate', desc: 'Balanced',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
  },
  { id: 'Fast',     desc: 'Pack it in',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
  },
]
const INTERESTS = ['Culture','Adventure','Food','Nature','Shopping','Beaches','History','Nightlife','Wellness','Photography']
const PERIOD_STYLE = {
  morning:   { label: 'Morning',   dot: '#f59e0b' },
  afternoon: { label: 'Afternoon', dot: '#f97316' },
  evening:   { label: 'Evening',   dot: '#6366f1' },
}
const AI_MESSAGES = [
  'Analysing your travel preferences…',
  'Researching top attractions…',
  'Curating the best local experiences…',
  'Selecting hotel recommendations…',
  'Finalising your day-by-day plan…',
]
const TRUST = [
  { value: '50,000+', label: 'Happy Travelers' },
  { value: '4.9★',    label: 'Average Rating' },
  { value: '200+',    label: 'Destinations' },
  { value: '2 hrs',   label: 'Avg Response' },
]
const MODIFY_SUGGESTIONS = [
  '✂️ Make it shorter (3 days)',
  '➕ Add one more day',
  '🏖️ More beach activities',
  '🥗 Only vegetarian food',
  '💰 Cut the budget in half',
  '👨‍👩‍👧 Make it family-friendly',
  '🌙 Add nightlife options',
  '🧘 Add wellness/spa activities',
]
const MODIFY_AI_MESSAGES = [
  'Reviewing your request…',
  'Adjusting the itinerary…',
  'Recalculating costs…',
  'Polishing the updated plan…',
]

/* ─── Typing effect hook ─────────────────────────────────────────────────────── */
function useTyping(text, speed = 28) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    setDisplayed('')
    if (!text) return
    let i = 0
    const t = setInterval(() => {
      setDisplayed(text.slice(0, ++i))
      if (i >= text.length) clearInterval(t)
    }, speed)
    return () => clearInterval(t)
  }, [text, speed])
  return displayed
}

/* ─── Main component ─────────────────────────────────────────────────────────── */
export default function ItineraryPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)          // 1 = where/when, 2 = style, 3 = interests
  const [form, setForm] = useState({ origin: '', destination: '', days: '5', start_date: '', budget: '', travel_type: 'Couple', interests: [], pace: 'Moderate', dietary: 'Any' })
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const [aiMsg, setAiMsg] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const [modifyPrompt, setModifyPrompt] = useState('')
  const [modifying, setModifying] = useState(false)
  const [modifyError, setModifyError] = useState('')
  const [modifyHistory, setModifyHistory] = useState([])
  const [modifyAiMsg, setModifyAiMsg] = useState(0)
  const modifyRef = useRef(null)

  // Cycle AI modify loading messages
  useEffect(() => {
    if (!modifying) return
    const t = setInterval(() => setModifyAiMsg((m) => (m + 1) % MODIFY_AI_MESSAGES.length), 1500)
    return () => clearInterval(t)
  }, [modifying])

  const [copied, setCopied] = useState(false)

  const aiIntro = useTyping(result ? `Based on your preferences for ${result.destination}, I've crafted this personalised ${result.days}-day itinerary — tailored to your travel style, budget, and interests.` : '', 20)

  // Cycle AI loading messages
  useEffect(() => {
    if (!loading) return
    const t = setInterval(() => setAiMsg((m) => (m + 1) % AI_MESSAGES.length), 1800)
    return () => clearInterval(t)
  }, [loading])

  const toggle = (i) => setForm((f) => ({ ...f, interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i] }))

  const filtered = SUGGESTIONS.filter((s) => form.destination && s.toLowerCase().includes(form.destination.toLowerCase()) && s.toLowerCase() !== form.destination.toLowerCase())

  const canNext1 = form.destination.trim().length > 0
  const canSubmit = canNext1

  // Sync itinerary to localStorage for chatbot access
  const syncItineraryToStorage = (data) => {
    if (data) {
      localStorage.setItem('trevos_active_itinerary', JSON.stringify(data))
      window.dispatchEvent(new CustomEvent('trevos_itinerary_updated', { detail: data }))
    }
  }

  // Listen for chatbot-triggered itinerary updates
  useEffect(() => {
    const handleChatbotUpdate = (e) => {
      if (e.detail && e.detail.destination) {
        setResult(e.detail)
        setModifyHistory((prev) => [...prev, { prompt: '(Modified via AI Chatbot)', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
      }
    }
    window.addEventListener('trevos_itinerary_updated', handleChatbotUpdate)
    return () => window.removeEventListener('trevos_itinerary_updated', handleChatbotUpdate)
  }, [])

  const handleGenerate = async () => {
    if (!canSubmit) { setError('Please enter a destination.'); return }
    setError(''); setLoading(true); setResult(null); setAiMsg(0)
    try {
      const { data } = await api.post('/api/itinerary/generate', {
        ...form,
        interests: form.interests.join(', ') || 'sightseeing, food, culture',
        travel_type: form.travel_type.toLowerCase(),
        pace: form.pace.toLowerCase(),
        dietary: form.dietary,
        origin: form.origin,
      })
      setResult(data)
      syncItineraryToStorage(data)
      setTimeout(() => document.getElementById('result-top')?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate. Please try again.')
    } finally { setLoading(false) }
  }

  const handleModify = async (customPrompt) => {
    const promptText = (customPrompt || modifyPrompt).trim()
    if (!promptText || !result) return
    setModifying(true)
    setModifyError('')
    setModifyAiMsg(0)
    try {
      const { data } = await api.post('/api/itinerary/modify', {
        currentItinerary: result,
        prompt: promptText
      })
      setModifyHistory((prev) => [...prev, { prompt: promptText, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
      setResult(data)
      syncItineraryToStorage(data)
      setModifyPrompt('')
      setTimeout(() => document.getElementById('result-top')?.scrollIntoView({ behavior: 'smooth' }), 200)
    } catch (err) {
      setModifyError(err.response?.data?.message || 'Failed to modify. Please try again.')
    } finally {
      setModifying(false)
    }
  }

  const handleModifyKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleModify()
    }
  }

  const handleShare = () => {
    const text = `🌍 My ${result?.days}-Day ${result?.destination} Itinerary — crafted by Trevos AI\n\nPlan your trip too: ${window.location.origin}/planner`
    if (navigator.share) {
      navigator.share({ title: `${result?.destination} Itinerary`, text, url: window.location.origin + '/planner' }).catch(() => {})
    } else {
      navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500) })
    }
  }

  const [pdfLoading, setPdfLoading] = useState(false)

  const handleDownloadPDF = async () => {
    if (!result) return
    setPdfLoading(true)
    try {
      const res = await api.post('/api/pdf/itinerary', result, {
        responseType: 'blob'
      })
      const blob = res.data
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `Trevos-${result.destination}-Itinerary.pdf`
      a.click(); URL.revokeObjectURL(url)
    } catch (err) {
      console.error('PDF Download Error:', err)
      alert('Could not generate PDF. Please try again.')
    } finally { setPdfLoading(false) }
  }

  const handleWhatsAppShare = () => {
    const msg = encodeURIComponent(
      `Hi Trevos Team 👋\n\nI just created a ${result?.days}-day itinerary for *${result?.destination}* using your AI Planner.\n\nCan you help me book this trip?\n\nPlan link: ${window.location.origin}/planner`
    )
    window.open(`https://wa.me/919664638831?text=${msg}`, '_blank')
  }

  const estimateCost = (itinerary) => {
    if (!itinerary?.length) return null
    let total = 0; let count = 0
    itinerary.forEach((day) => {
      Object.values(day.activities || {}).forEach((act) => {
        const costStr = String(act.cost || '').toLowerCase()
        if (costStr.includes('free') || costStr.includes('included')) { count++; return }
        const raw = costStr.replace(/[₹$,]/g, '')
        const nums = raw.match(/\d+/g)
        if (nums) {
          const valid = nums.map(Number).filter(n => !isNaN(n))
          if (valid.length > 0) { total += Math.max(...valid); count++ }
        }
      })
    })
    return count ? total : null
  }

  return (
    <div className="min-h-screen" style={{ background: '#f8f7f4' }}>
      <SEOHead title="AI Travel Planner - Generate Your Perfect Itinerary" description="Generate a personalised travel itinerary with Trevos AI." path="/planner" />

      {/* ── HERO: clean white split ── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] px-4 py-1.5 rounded-full mb-6 border" style={{ color: '#351823', borderColor: 'rgba(53,24,35,0.2)', background: 'rgba(53,24,35,0.04)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#351823"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
              AI-Powered · Groq Llama 3.3
            </div>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem,4.5vw,3.2rem)', fontWeight: 900, color: '#1a1a1a', lineHeight: 1.1 }} className="mb-5">
              Your perfect trip,<br />
              <span style={{ color: '#351823' }}>crafted by AI.</span>
            </h1>
            <p className="text-gray-500 text-base leading-relaxed mb-8 max-w-md">
              Tell us your destination and travel style — get a complete day-by-day itinerary with real places, hotels, food picks, and insider tips in seconds.
            </p>
            {/* Trust row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {TRUST.map((t) => (
                <div key={t.label} className="text-center p-3 rounded-2xl border border-gray-100 bg-gray-50">
                  <div className="font-black text-gray-900 text-lg leading-none" style={{ color: '#351823' }}>{t.value}</div>
                  <div className="text-gray-400 text-[10px] mt-1 uppercase tracking-widest">{t.label}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Right: preview card */}
          <div className="hidden lg:block">
            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
              <div className="px-6 py-4 border-b border-gray-50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black" style={{ background: '#351823' }}>1</div>
                <div>
                  <div className="font-black text-gray-900 text-sm">Day 1 · Maldives</div>
                  <div className="text-gray-400 text-xs">3 activities planned</div>
                </div>
              </div>
              {[
                { dot: '#f59e0b', label: 'Morning', title: 'Arrival & Overwater Villa Check-in', cost: 'Included' },
                { dot: '#f97316', label: 'Afternoon', title: 'Coral Reef Snorkeling at House Reef', cost: '₹1,200' },
                { dot: '#6366f1', label: 'Evening', title: 'Sunset Dinner on Private Deck', cost: '₹2,500' },
              ].map((a) => (
                <div key={a.label} className="px-6 py-4 border-b border-gray-50 last:border-0 flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: a.dot }} />
                  <div className="flex-1">
                    <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{a.label}</div>
                    <div className="font-semibold text-gray-900 text-sm">{a.title}</div>
                  </div>
                  <div className="text-xs font-semibold text-gray-400 flex-shrink-0">{a.cost}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* ── LUXURY STEP FORM ── */}
      <section className="py-20 px-6 relative">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-40 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(53,24,35,0.05) 0%, rgba(248,247,244,0) 70%)' }} />
        
        <div className="max-w-3xl mx-auto relative z-10">

          {/* Premium Step Indicator */}
          <div className="flex items-center justify-between mb-14 relative">
            <div className="absolute left-[10%] right-[10%] top-1/2 -translate-y-1/2 h-[2px] bg-gray-200/60 -z-10 rounded-full overflow-hidden">
              <div className="h-full transition-all duration-700 ease-in-out" style={{ background: '#351823', width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }} />
            </div>
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center gap-3 bg-[#f8f7f4] px-4 cursor-pointer" onClick={() => step > s && setStep(s)}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 shadow-sm ${step === s ? 'scale-110' : ''}`}
                  style={{ 
                    background: step === s ? '#351823' : step > s ? 'white' : 'white', 
                    color: step === s ? 'white' : step > s ? '#351823' : '#d1d5db',
                    border: step > s ? '2px solid #351823' : '2px solid transparent'
                  }}>
                  {step > s ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> : s}
                </div>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] transition-colors duration-300" style={{ color: step >= s ? '#351823' : '#9ca3af' }}>
                  {s === 1 ? 'Logistics' : s === 2 ? 'Preferences' : 'Interests'}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 sm:p-14 shadow-[0_20px_80px_rgba(0,0,0,0.04)] border border-gray-100">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-10">
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2.2rem', fontWeight: 900, color: '#1a1a1a' }} className="mb-2">Where are you going?</h2>
                  <p className="text-gray-400 text-sm">Define your destination, dates, and budget.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                  {/* Origin */}
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-3 pl-1">Travelling From</label>
                    <input
                      value={form.origin}
                      onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
                      placeholder="e.g. London, UK"
                      className="w-full text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl px-5 py-4 outline-none focus:bg-white focus:border-[#351823] focus:ring-4 focus:ring-[#351823]/10 transition-all placeholder:text-gray-300"
                    />
                  </div>
                  {/* Destination */}
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-3 pl-1">Destination *</label>
                    <input
                      ref={inputRef}
                      value={form.destination}
                      onChange={(e) => { setForm((f) => ({ ...f, destination: e.target.value })); setShowSuggestions(true) }}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      placeholder="e.g. Paris, France"
                      className="w-full text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl px-5 py-4 outline-none focus:bg-white focus:border-[#351823] focus:ring-4 focus:ring-[#351823]/10 transition-all placeholder:text-gray-300"
                    />
                    {showSuggestions && filtered.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden py-2" style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
                        {filtered.slice(0, 5).map((s) => (
                          <button key={s} type="button"
                            onMouseDown={() => { setForm((f) => ({ ...f, destination: s })); setShowSuggestions(false) }}
                            className="w-full text-left px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#351823" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {!form.destination && (
                  <div className="flex flex-wrap items-center gap-2 mb-8 px-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#351823]/40">Popular:</span>
                    {SUGGESTIONS.slice(0, 5).map((s) => (
                      <button key={s} type="button" onClick={() => setForm((f) => ({ ...f, destination: s }))}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 border border-gray-200 text-gray-500 hover:border-[#351823]/30 hover:text-[#351823] transition-all">
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10 mt-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-3 pl-1">Duration</label>
                    <div className="relative">
                      <select value={form.days} onChange={(e) => setForm((f) => ({ ...f, days: e.target.value }))}
                        className="w-full text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl px-5 py-4 outline-none focus:bg-white focus:border-[#351823] focus:ring-4 focus:ring-[#351823]/10 transition-all appearance-none">
                        {[2,3,4,5,6,7,10,14].map((d) => <option key={d} value={d}>{d} Days</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-3 pl-1">Start Date</label>
                    <input type="date" value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                      className="w-full text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl px-5 py-4 outline-none focus:bg-white focus:border-[#351823] focus:ring-4 focus:ring-[#351823]/10 transition-all uppercase" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-3 pl-1">Total Budget</label>
                    <div className="relative">
                      <input value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                        placeholder="e.g. ₹50,000"
                        className="w-full text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl px-5 py-4 outline-none focus:bg-white focus:border-[#351823] focus:ring-4 focus:ring-[#351823]/10 transition-all placeholder:text-gray-300" />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end">
                  <button onClick={() => canNext1 && setStep(2)} disabled={!canNext1}
                    className="w-full sm:w-auto px-10 py-4 rounded-2xl text-white font-black text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:scale-[1.02] flex items-center justify-center gap-3"
                    style={{ background: '#351823', boxShadow: canNext1 ? '0 10px 30px rgba(53,24,35,0.25)' : 'none' }}>
                    Continue to Preferences
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="text-center mb-10">
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2.2rem', fontWeight: 900, color: '#1a1a1a' }} className="mb-2">How do you travel?</h2>
                  <p className="text-gray-400 text-sm">Tell us your style, pace, and dietary needs.</p>
                </div>

                <div className="mb-10">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-4 pl-1 text-center sm:text-left">Who's travelling?</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {TRAVEL_TYPES.map((t) => {
                      const active = form.travel_type === t.id
                      return (
                        <button key={t.id} type="button" onClick={() => setForm((f) => ({ ...f, travel_type: t.id }))}
                          className="flex flex-col items-center justify-center gap-3 py-8 rounded-[1.5rem] border-2 transition-all hover:scale-[1.02]"
                          style={{ borderColor: active ? '#351823' : '#f3f4f6', background: active ? 'rgba(53,24,35,0.03)' : '#fff', boxShadow: active ? '0 10px 30px rgba(53,24,35,0.08)' : '0 2px 10px rgba(0,0,0,0.02)' }}>
                          <div style={{ color: active ? '#351823' : '#d1d5db', transition: 'all 0.3s', transform: active ? 'scale(1.1)' : 'scale(1)' }}>{t.icon}</div>
                          <div className="text-center mt-1">
                            <div className="font-black text-gray-900 text-sm leading-none mb-1.5">{t.id}</div>
                            <div className="text-gray-400 text-[10px] uppercase tracking-widest">{t.desc}</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-4 pl-1 text-center sm:text-left">Travel pace</label>
                    <div className="space-y-3">
                      {PACES.map((p) => {
                        const active = form.pace === p.id
                        return (
                          <button key={p.id} type="button" onClick={() => setForm((f) => ({ ...f, pace: p.id }))}
                            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl border-2 transition-all"
                            style={{ borderColor: active ? '#351823' : '#f3f4f6', background: active ? 'rgba(53,24,35,0.03)' : '#fff' }}>
                            <div style={{ color: active ? '#351823' : '#d1d5db' }}>{p.icon}</div>
                            <div className="text-left flex-1">
                              <div className="font-bold text-gray-900 text-sm">{p.id}</div>
                              <div className="text-gray-400 text-[11px] mt-0.5">{p.desc}</div>
                            </div>
                            {active && <div className="w-2 h-2 rounded-full" style={{ background: '#351823' }} />}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-4 pl-1 text-center sm:text-left">Dietary Needs</label>
                    <div className="flex flex-wrap gap-2.5 justify-center sm:justify-start">
                      {['Any', 'Vegetarian', 'Vegan', 'Jain', 'Halal', 'Gluten-Free'].map((d) => {
                        const active = form.dietary === d
                        return (
                          <button key={d} type="button" onClick={() => setForm((f) => ({...f, dietary: d}))}
                            className="px-5 py-3 rounded-full text-xs font-bold border-2 transition-all hover:scale-105"
                            style={{ borderColor: active ? '#351823' : '#f3f4f6', background: active ? '#351823' : '#fff', color: active ? 'white' : '#6b7280', boxShadow: active ? '0 8px 20px rgba(53,24,35,0.15)' : 'none' }}>
                            {d}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center">
                  <button onClick={() => setStep(1)} className="px-6 py-4 rounded-2xl text-gray-400 font-bold text-sm hover:text-gray-900 transition-colors flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                    Go Back
                  </button>
                  <button onClick={() => setStep(3)} className="w-full sm:w-auto px-10 py-4 rounded-2xl text-white font-black text-sm transition-all hover:scale-[1.02] flex items-center justify-center gap-3"
                    style={{ background: '#351823', boxShadow: '0 10px 30px rgba(53,24,35,0.25)' }}>
                    Continue to Interests
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="text-center mb-10">
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2.2rem', fontWeight: 900, color: '#1a1a1a' }} className="mb-2">What do you love?</h2>
                  <p className="text-gray-400 text-sm">Select your interests and let the AI tailor your plan.</p>
                </div>

                <div className="flex flex-wrap justify-center gap-3 mb-12">
                  {INTERESTS.map((i) => {
                    const active = form.interests.includes(i)
                    return (
                      <button key={i} type="button" onClick={() => toggle(i)}
                        className="px-6 py-3.5 rounded-full text-sm font-bold border-2 transition-all hover:scale-105"
                        style={{ borderColor: active ? '#351823' : '#f3f4f6', background: active ? '#351823' : '#fff', color: active ? 'white' : '#6b7280', boxShadow: active ? '0 8px 20px rgba(53,24,35,0.15)' : 'none' }}>
                        {active && <span className="mr-2 opacity-80">✓</span>}
                        {i}
                      </button>
                    )
                  })}
                </div>

                {/* Luxury Summary Card */}
                <div className="bg-gray-50/50 rounded-3xl border border-gray-100 p-6 mb-8 text-sm relative overflow-hidden">
                  <div className="absolute top-0 bottom-0 left-0 w-1 bg-[#351823]" />
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Trip Summary</p>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2"><span className="font-semibold text-gray-900 w-20">Route:</span> <span className="text-gray-600">{form.origin ? `${form.origin} → ` : ''}{form.destination} ({form.days} days)</span></div>
                    <div className="flex flex-wrap gap-2"><span className="font-semibold text-gray-900 w-20">Budget:</span> <span className="text-gray-600">{form.budget || 'Open timeframe'}</span></div>
                    <div className="flex flex-wrap gap-2"><span className="font-semibold text-gray-900 w-20">Style:</span> <span className="text-gray-600">{form.travel_type} · {form.pace} pace{form.dietary !== 'Any' ? ` · ${form.dietary}` : ''}</span></div>
                    {form.interests.length > 0 && <div className="flex flex-wrap gap-2"><span className="font-semibold text-gray-900 w-20">Interests:</span> <span className="text-gray-600 truncate">{form.interests.join(', ')}</span></div>}
                  </div>
                </div>

                {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-5 py-4 mb-6 shadow-sm flex items-center gap-3"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> {error}</div>}

                <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center">
                  <button onClick={() => setStep(2)} className="px-6 py-4 rounded-2xl text-gray-400 font-bold text-sm hover:text-gray-900 transition-colors flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                    Go Back
                  </button>
                  <button onClick={handleGenerate} disabled={loading}
                    className="w-full sm:w-auto px-10 py-5 rounded-full text-white font-black text-sm transition-all flex items-center justify-center gap-3 disabled:opacity-60 hover:scale-[1.02] relative overflow-hidden group"
                    style={{ background: '#351823', boxShadow: '0 12px 35px rgba(53,24,35,0.3)' }}>
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    {loading ? (
                      <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10" /><span className="relative z-10 flex-shrink-0">{AI_MESSAGES[aiMsg]}</span></>
                    ) : (
                      <><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="relative z-10 flex-shrink-0"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg><span className="relative z-10 flex-shrink-0">Generate My Itinerary</span></>
                    )}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>


      {/* ── RESULT ── */}
      {result && (
        <section id="result-top" className="py-16 px-6">
          <div className="max-w-4xl mx-auto">

            {/* AI message with typing effect */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 mb-10 flex items-start gap-4" style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white flex-shrink-0" style={{ background: '#351823' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
              </div>
              <div className="flex-1">
                <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: '#351823' }}>Trevos AI</div>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {aiIntro}<span className="animate-pulse">|</span>
                </p>
              </div>
              {result._mock && (
                <div className="text-[10px] font-semibold px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 flex-shrink-0">Demo</div>
              )}
            </div>

            {/* Result title */}
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] mb-1" style={{ color: '#351823' }}>Your Personalised Itinerary</p>
              <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2.4rem', fontWeight: 900, color: '#1a1a1a' }}>{result.destination}</h2>
                  <p className="text-gray-400 text-sm mt-1">{result.days}-Day Premium Travel Plan</p>
                </div>
                {/* Action buttons */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Download PDF */}
                  <button onClick={handleDownloadPDF} disabled={pdfLoading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex-shrink-0 text-white disabled:opacity-60"
                    style={{ background: '#351823', boxShadow: '0 4px 14px rgba(53,24,35,0.25)' }}>
                    {pdfLoading ? (
                      <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
                    ) : (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download PDF</>
                    )}
                  </button>
                  {/* Share */}
                  <button onClick={handleShare}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all flex-shrink-0"
                    style={{ borderColor: copied ? '#10b981' : '#351823', color: copied ? '#10b981' : '#351823', background: copied ? 'rgba(16,185,129,0.05)' : 'rgba(53,24,35,0.04)' }}>
                    {copied ? (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied!</>
                    ) : (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg> Share Plan</>
                    )}
                  </button>
                  {/* Modify via Chat */}
                  <button
                    onClick={() => {
                      syncItineraryToStorage(result)
                      // Open the chatbot by dispatching a custom event or toggling state
                      const fab = document.querySelector('[data-chatbot-open]')
                      if (fab) fab.click()
                      else {
                        // Fallback: dispatch event to open chatbot
                        window.dispatchEvent(new CustomEvent('trevos_open_chatbot'))
                      }
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all flex-shrink-0 hover:scale-[1.02]"
                    style={{ borderColor: '#10b981', color: '#10b981', background: 'rgba(16,185,129,0.04)' }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    Modify via Chat
                  </button>
                </div>
              </div>
            </div>

            {/* ── COST SUMMARY CARD ── */}
            {(() => {
              const est = estimateCost(result.itinerary)
              const travelers = parseInt(form.days) || 1
              const perPerson = est
              const forTwo = est ? est * 2 : null
              if (!est) return null
              return (
                <div className="bg-white rounded-3xl border border-gray-100 p-6 mb-10 overflow-hidden relative" style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                  {/* Accent bar */}
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl" style={{ background: 'linear-gradient(90deg, #351823, #5a2d3a)' }} />
                  <div className="flex items-start justify-between gap-6 flex-wrap">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-1">Estimated Trip Cost</p>
                      <div className="flex items-end gap-2">
                        <span style={{ fontFamily: 'Georgia, serif', fontSize: '2.2rem', fontWeight: 900, color: '#351823', lineHeight: 1 }}>
                          ₹{perPerson.toLocaleString('en-IN')}
                        </span>
                        <span className="text-gray-400 text-sm mb-1">/ person</span>
                      </div>
                      <p className="text-gray-400 text-xs mt-1">Based on activity costs · excludes flights & hotels</p>
                    </div>
                    <div className="flex gap-4 flex-wrap">
                      {[
                        { label: 'Solo', value: perPerson, icon: '🎒' },
                        { label: 'Couple', value: forTwo, icon: '💑' },
                        { label: 'Family (4)', value: perPerson ? perPerson * 4 : null, icon: '👨‍👩‍👧' },
                      ].map((g) => g.value && (
                        <div key={g.label} className="text-center px-4 py-3 rounded-2xl border border-gray-100 bg-gray-50 min-w-[90px]">
                          <div className="text-lg mb-1">{g.icon}</div>
                          <div className="font-black text-gray-900 text-sm">₹{g.value.toLocaleString('en-IN')}</div>
                          <div className="text-gray-400 text-[10px] mt-0.5">{g.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2 text-xs text-gray-400">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    Estimates are approximate. Contact Trevos for exact pricing and package deals.
                    <button onClick={() => navigate('/packages')} className="ml-auto font-semibold underline flex-shrink-0" style={{ color: '#351823' }}>View Packages →</button>
                  </div>
                </div>
              )
            })()}

            {/* Days */}
            <div className="space-y-4 mb-14">
              {result.itinerary?.map((day) => (
                <div key={day.day} className="bg-white rounded-3xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}>
                  <div className="flex items-center gap-4 px-6 py-4 border-b border-gray-50">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0" style={{ background: '#351823' }}>{day.day}</div>
                    <div className="font-black text-gray-900">Day {day.day}</div>
                    <div className="ml-auto text-xs text-gray-300">3 activities</div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-50">
                    {['morning','afternoon','evening'].map((period) => {
                      const act = day.activities?.[period]
                      const s = PERIOD_STYLE[period]
                      if (!act) return null
                      return (
                        <div key={period} className="p-5">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full" style={{ background: s.dot }} />
                            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">{s.label}</span>
                          </div>
                          <div className="font-black text-gray-900 text-sm leading-snug mb-2">{act.title}</div>
                          <p className="text-gray-400 text-xs leading-relaxed mb-3">{act.description}</p>
                          <div className="flex flex-wrap gap-1.5">
                            <span className="text-[10px] text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">{act.time_required}</span>
                            <span className="text-[10px] text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">{act.cost}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Hotels */}
            {result.hotels && (
              <div className="mb-12">
                <p className="text-xs font-bold uppercase tracking-[0.2em] mb-1" style={{ color: '#351823' }}>Where to Stay</p>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.5rem', fontWeight: 900, color: '#1a1a1a' }} className="mb-6">Recommended Hotels</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Budget', key: 'budget', accent: '#10b981' },
                    { label: 'Mid-Range', key: 'mid_range', accent: '#3b82f6' },
                    { label: 'Luxury', key: 'luxury', accent: '#d97706' },
                  ].map(({ label, key, accent }) => (
                    <div key={key} className="bg-white rounded-2xl border border-gray-100 p-5" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</span>
                      </div>
                      {result.hotels[key]?.map((h, i) => (
                        <div key={i} className="mb-3 last:mb-0">
                          <div className="font-bold text-gray-900 text-sm">{h.name}</div>
                          <div className="text-gray-400 text-xs mt-0.5">{h.area}</div>
                          <div className="font-black text-sm mt-1" style={{ color: accent }}>{h.price_per_night}</div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Food + Tips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              {result.food?.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] mb-1" style={{ color: '#351823' }}>Eat Like a Local</p>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.3rem', fontWeight: 900, color: '#1a1a1a' }} className="mb-5">Food Picks</h3>
                  <div className="space-y-3">
                    {result.food.map((f, i) => (
                      <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start gap-3">
                        <div className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0" style={{ background: '#351823' }}>{i+1}</div>
                        <div>
                          <div className="font-bold text-gray-900 text-sm">{f.name}</div>
                          <div className="text-xs font-semibold mt-0.5" style={{ color: '#351823' }}>{f.type}</div>
                          <div className="text-gray-400 text-xs mt-1">{f.must_try}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {result.tips?.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] mb-1" style={{ color: '#351823' }}>Expert Advice</p>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.3rem', fontWeight: 900, color: '#1a1a1a' }} className="mb-5">Travel Tips</h3>
                  <div className="space-y-3">
                    {result.tips.map((tip, i) => (
                      <div key={i} className="bg-white rounded-2xl border border-gray-100 px-4 py-3.5 flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: '#351823' }}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── AI Modify Chatbot Section ── */}
            <div id="modify-section" ref={modifyRef} className="bg-white rounded-3xl border border-[#351823]/10 p-6 md:p-8 mb-12 shadow-[0_10px_40px_rgba(53,24,35,0.06)] relative overflow-hidden">
              {/* Decorative glow */}
              <div className="absolute top-[-60px] right-[-60px] w-56 h-56 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(53,24,35,0.06) 0%, transparent 70%)' }} />
              <div className="absolute bottom-[-40px] left-[-40px] w-40 h-40 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(53,24,35,0.04) 0%, transparent 70%)' }} />

              {/* Header */}
              <div className="flex items-center gap-3 mb-1 relative z-10">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md" style={{ background: 'linear-gradient(135deg, #351823, #5a2d3a)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.4rem', fontWeight: 900, color: '#1a1a1a', lineHeight: 1.2 }}>Refine Your Plan</h3>
                  <p className="text-gray-400 text-[11px] mt-0.5">Ask the AI to modify anything—activities, budget, duration, food & more</p>
                </div>
              </div>

              {/* Modification History Trail */}
              {modifyHistory.length > 0 && (
                <div className="mt-5 mb-5 relative z-10">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.18em] mb-3">Change History</p>
                  <div className="space-y-2">
                    {modifyHistory.map((h, i) => (
                      <div key={i} className="flex items-center gap-3 py-2 px-4 rounded-xl bg-[#351823]/[0.03] border border-[#351823]/[0.06]">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#351823' }}>
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        <span className="text-gray-700 text-sm flex-1 truncate">{h.prompt}</span>
                        <span className="text-gray-300 text-[10px] font-mono flex-shrink-0">{h.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Suggestion Chips */}
              <div className="flex flex-wrap gap-2 mt-5 mb-4 relative z-10">
                {MODIFY_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleModify(s)}
                    disabled={modifying}
                    className="px-3.5 py-2 rounded-full text-xs font-semibold border border-gray-200 bg-gray-50/80 text-gray-600 hover:border-[#351823]/30 hover:text-[#351823] hover:bg-[#351823]/[0.03] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Error */}
              {modifyError && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4 shadow-sm flex items-center gap-2 relative z-10">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {modifyError}
                </div>
              )}

              {/* Loading state */}
              {modifying && (
                <div className="flex items-center gap-3 py-3 px-5 rounded-2xl bg-[#351823]/[0.04] border border-[#351823]/10 mb-4 relative z-10">
                  <div className="w-5 h-5 border-2 border-[#351823]/20 border-t-[#351823] rounded-full animate-spin flex-shrink-0" />
                  <span className="text-sm font-semibold" style={{ color: '#351823' }}>{MODIFY_AI_MESSAGES[modifyAiMsg]}</span>
                </div>
              )}

              {/* Input Area */}
              <div className="relative z-10">
                <textarea
                  value={modifyPrompt}
                  onChange={(e) => setModifyPrompt(e.target.value)}
                  onKeyDown={handleModifyKeyDown}
                  placeholder="Describe what you'd like changed… e.g. 'Replace Day 2 afternoon with a cooking class' or 'Add a spa day'"
                  className="w-full text-sm text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl px-5 py-4 pr-28 outline-none focus:bg-white focus:border-[#351823] focus:ring-4 focus:ring-[#351823]/10 transition-all placeholder:text-gray-400 min-h-[90px] resize-none"
                />
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <span className="text-[10px] text-gray-300 hidden sm:block">⌘ Enter</span>
                  <button
                    onClick={() => handleModify()}
                    disabled={modifying || !modifyPrompt.trim()}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.03] active:scale-[0.98]"
                    style={{ background: modifying ? '#6b5060' : '#351823', boxShadow: !modifying && modifyPrompt.trim() ? '0 4px 14px rgba(53,24,35,0.3)' : 'none' }}
                  >
                    {modifying ? (
                      <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Updating...</>
                    ) : (
                      <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send</>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="rounded-3xl p-10 text-center text-white" style={{ background: '#351823' }}>
              <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] mb-2">Ready to Go?</p>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.8rem', fontWeight: 900 }} className="mb-3">Love this itinerary?</h3>
              <p className="text-white/55 text-sm mb-8 max-w-sm mx-auto">Let Trevos handle all the bookings — hotels, transfers, and activities.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button onClick={handleDownloadPDF} disabled={pdfLoading}
                  className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white font-black text-sm hover:bg-gray-50 transition-all w-full sm:w-auto disabled:opacity-60" style={{ color: '#351823' }}>
                  {pdfLoading ? <><div className="w-4 h-4 border-2 border-[#351823]/30 border-t-[#351823] rounded-full animate-spin" /> Generating PDF...</> : <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download PDF</>}
                </button>
                <button onClick={handleWhatsAppShare}
                  className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-white border border-white/25 hover:bg-white/10 transition-all w-full sm:w-auto">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Send via WhatsApp
                </button>
              </div>
            </div>

          </div>
        </section>
      )}

    </div>
  )
}
