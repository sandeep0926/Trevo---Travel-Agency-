import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api.js'
import { waUrl } from '../lib/whatsapp.js'
import PackageCard from '../components/PackageCard.jsx'
import { useReveal } from '../lib/useReveal.js'
import SEOHead from '../components/SEOHead.jsx'
import { schemas } from '../lib/seo.js'

const POPULAR = ['Maldives', 'Bali', 'Dubai', 'Santorini', 'Kyoto', 'Rajasthan']

const HERO_SLIDES = [
  {
    img: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
    heading: 'Your Dream Journey',
    sub: 'Starts Right Here',
    caption: 'Swiss Alps, Switzerland',
  },
  {
    img: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1920&q=80',
    heading: 'Escape to Paradise',
    sub: 'Maldives Awaits You',
    caption: 'Maldives, Indian Ocean',
  },
  {
    img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1920&q=80',
    heading: 'Discover Ancient Cultures',
    sub: 'Bali & Beyond',
    caption: 'Ubud, Bali',
  },
  {
    img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1920&q=80',
    heading: 'Romance at Every Turn',
    sub: 'Santorini Sunsets',
    caption: 'Oia, Santorini',
  },
]

const STATS = [
  { value: '500+', label: 'Happy Travelers' },
  { value: '50+', label: 'Destinations' },
  { value: '2026', label: 'Est. in Gujarat' },
  { value: '4.9★', label: 'Avg. Rating' },
]

const TOUR_TYPES = [
  { id: 'family', label: 'Family', count: 24, img: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80' },
  { id: 'honeymoon', label: 'Honeymoon', count: 18, img: 'https://images.unsplash.com/photo-1543731068-7e0f5beff43a?w=800&q=80' },
  { id: 'adventure', label: 'Adventure', count: 32, img: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=800&q=80' },
  { id: 'solo', label: 'Solo', count: 15, img: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80' },
]

const MOCK_PACKAGES = [
  { _id: 'm1', title: 'Maldives Overwater Escape', destination: 'North Male Atoll, Maldives', duration: 7, price: 207499, type: 'honeymoon', isAvailable: true, images: ['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80'] },
  { _id: 'm2', title: 'Bali Spiritual Retreat', destination: 'Ubud & Seminyak, Bali', duration: 6, price: 89499, type: 'leisure', isAvailable: true, images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80'] },
  { _id: 'm3', title: 'Swiss Alps Adventure', destination: 'Interlaken & Zermatt', duration: 9, price: 345999, type: 'adventure', isAvailable: true, images: ['https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80'] },
  { _id: 'm4', title: 'Santorini Honeymoon', destination: 'Oia & Fira, Greece', duration: 6, price: 187499, type: 'honeymoon', isAvailable: true, images: ['https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80'] },
  { _id: 'm5', title: 'Dubai Gold & Glamour', destination: 'Downtown & Palm Jumeirah', duration: 5, price: 112499, type: 'hotel', isAvailable: true, images: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80'] },
  { _id: 'm6', title: 'Rajasthan Royal Tour', destination: 'Jaipur, Jodhpur & Udaipur', duration: 8, price: 65499, type: 'tour', isAvailable: true, images: ['https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80'] },
]
const WHY_CARDS = [
  {
    title: '24×7 Expert Support',
    desc: 'Round-the-clock assistance so you never travel alone.',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
      </svg>
    ),
  },
  {
    title: 'Handcrafted Itineraries',
    desc: 'Every trip is tailored to your preferences and budget.',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white">
        <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"/>
      </svg>
    ),
  },
  {
    title: 'Best Price Guaranteed',
    desc: 'We match or beat any competitor price, every time.',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white">
        <circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 6v2m0 8v2"/>
      </svg>
    ),
  },
  {
    title: 'Fully Insured Travel',
    desc: 'Travel with complete peace of mind and full coverage.',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
]

const WHY_BULLETS = [
  'Growing community of happy travelers across India',
  'Dedicated travel manager for every booking',
  'Transparent pricing with zero hidden charges',
  'Instant WhatsApp support for all queries',
]

const TESTIMONIALS = [
  { initials: 'PS', color: 'bg-[#351823]', name: 'Priya & Rahul Sharma', role: 'Couple · Maldives', text: 'Trevos made our honeymoon absolutely magical. Every detail was perfectly arranged — from the resort to the transfers. We felt truly cared for throughout the trip.' },
  { initials: 'DV', color: 'bg-blue-500', name: 'Deepak Verma', role: 'Solo Traveler · Bali', text: "As a solo traveler I was nervous, but Trevos's team was incredibly supportive. The itinerary was spot-on and the prices were unbeatable. Highly recommended!" },
  { initials: 'AN', color: 'bg-purple-500', name: 'Aisha Nair', role: 'Family · Rajasthan', text: 'Our family trip to Rajasthan was seamless thanks to Trevos. The kids loved every moment and the heritage hotels were stunning. Will definitely book again.' },
]


export default function HomePage() {
  const [packages, setPackages] = useState(MOCK_PACKAGES)
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [slide, setSlide] = useState(0)
  const navigate = useNavigate()
  useReveal()

  useEffect(() => {
    api.get('/api/packages?limit=6')
      .then(({ data }) => {
        const list = data.packages || data
        if (list.length > 0) setPackages(list)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const q = new URLSearchParams()
    if (destination) q.set('q', destination)
    navigate(`/search?${q}`)
  }

  const current = HERO_SLIDES[slide]

  return (
    <div className="bg-white min-h-screen">
      <SEOHead
        title="Luxury Travel Packages & Holiday Deals"
        description="Discover premium luxury travel packages to Maldives, Bali, Santorini, Swiss Alps & more. Handcrafted itineraries by Trevos — India's trusted luxury travel agency."
        path="/"
        schema={[schemas.organization, schemas.website]}
      />

      {/* ── HERO with slideshow ── */}
      <section className="relative h-screen text-white overflow-hidden">
        {/* Slides */}
        {HERO_SLIDES.map((s, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: i === slide ? 1 : 0 }}
          >
            <img src={s.img} alt={s.caption} className="img-cover" />
            <div className="absolute inset-0 bg-black/55" />
          </div>
        ))}

        {/* Prev / Next arrows */}
        <button
          onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
        >
          ‹
        </button>
        <button
          onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
        >
          ›
        </button>

        {/* Main hero content — centered in viewport minus navbar */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6" style={{ paddingTop: '64px' }}>
          <div className="w-full max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-sm font-medium mb-6">
              <span>🌿</span> Gujarat's Most Trusted Travel Agency · 500+ Happy Travelers
            </div>

            <h1 className="text-5xl md:text-6xl font-black mb-4 leading-tight transition-all duration-700">
              {current.heading}<br />
              <span className="text-amber-300">{current.sub}</span>
            </h1>
            <p className="text-gray-200 text-base md:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
              Trevos crafts extraordinary travel experiences tailored just for you.
            </p>

            {/* Search card */}
            <div className="bg-white rounded-2xl shadow-2xl p-5 max-w-2xl mx-auto mb-5">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 text-left">Where To?</label>
                  <input
                    type="text"
                    placeholder="Search destination..."
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full text-gray-800 text-sm font-medium outline-none border-b border-gray-200 pb-1 focus:border-[#351823] transition-colors bg-transparent"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 text-left">Travel Date</label>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full text-gray-800 text-sm font-medium outline-none border-b border-gray-200 pb-1 focus:border-[#351823] transition-colors bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="sm:self-end px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-[#351823] hover:bg-[#2a1219] whitespace-nowrap transition-all hover:-translate-y-0.5"
                >
                  🔍 Search Trips →
                </button>
              </form>
            </div>

            {/* Popular quick links */}
            <div className="flex flex-wrap justify-center gap-2">
              <span className="text-white/50 text-sm self-center">Popular:</span>
              {POPULAR.map((dest) => (
                <button
                  key={dest}
                  onClick={() => navigate(`/search?q=${dest}`)}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium hover:bg-white/20 transition-colors"
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats bar — pinned to bottom of hero */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-black/40 backdrop-blur-sm border-t border-white/10">
          <div className="max-w-3xl mx-auto px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map((s, i) => (
              <div key={s.label} className={`text-center ${i < 3 ? 'md:border-r border-white/20' : ''}`}>
                <div className="text-xl font-black text-white">{s.value}</div>
                <div className="text-xs text-gray-300 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Slide dots — above stats bar */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`rounded-full transition-all duration-300 ${i === slide ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40'}`}
            />
          ))}
        </div>

        {/* Slide caption */}
        <div className="absolute bottom-24 right-8 z-20 hidden md:block">
          <div className="bg-black/40 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2 text-xs text-white/80">
            📍 {current.caption}
          </div>
        </div>
      </section>

      {/* ── FEATURED PACKAGES ── */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10 reveal">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-[#351823]/10 text-[#351823] text-xs font-bold px-3 py-1.5 rounded-full mb-3">
                🌿 CURATED PACKAGES
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Featured Packages</h2>
            </div>
            <button
              onClick={() => navigate('/search')}
              className="hidden sm:flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors border border-gray-300 px-4 py-2 rounded-lg hover:border-gray-500"
            >
              All Packages →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.slice(0, 6).map((pkg, i) => (
              <div key={pkg._id} className="reveal-scale" style={{ transitionDelay: `${i * 0.08}s` }}>
                <PackageCard pkg={pkg} />
              </div>
            ))}
          </div>

          {/* CTA banner */}
          <div className="mt-10 rounded-2xl p-8 bg-[#351823] flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-white font-bold text-lg mb-1">We build custom itineraries too.</h3>
              <p className="text-white/70 text-sm">Tell us your dream destination and we'll craft the perfect trip.</p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => navigate('/search')}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#351823] bg-white hover:bg-gray-100 transition-all hover:-translate-y-0.5"
              >
                Browse Packages →
              </button>
              <a
                href={waUrl({ type: 'expert' })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white border border-white/40 hover:border-white transition-colors"
              >
                📞 Contact Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── EXPLORE BY TOUR TYPE ── */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-end justify-between mb-10 reveal">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[#351823] text-xs font-bold mb-3 tracking-widest uppercase">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="#351823"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                Travel Styles
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">Explore by Tour Type</h2>
            </div>
            <button
              onClick={() => navigate('/packages')}
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#351823] hover:gap-2.5 transition-all"
            >
              All Packages
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
          </div>

          {/* 4-card horizontal row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TOUR_TYPES.map((t, i) => (
              <div
                key={t.id}
                className="relative rounded-3xl overflow-hidden cursor-pointer group reveal-scale"
                style={{ height: '380px', transitionDelay: `${i * 0.08}s` }}
                onClick={() => navigate(`/packages?category=${t.label}`)}
              >
                {/* Photo */}
                <img
                  src={t.img}
                  alt={t.label}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />

                {/* Gradient overlay — stronger at bottom */}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)' }} />

                {/* Bottom-left label */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <div className="text-white font-black text-xl leading-tight mb-0.5">{t.label}</div>
                  <div className="text-white/65 text-xs font-medium">{t.count} Packages</div>
                </div>

                {/* Hover ring */}
                <div className="absolute inset-0 rounded-3xl ring-2 ring-white/0 group-hover:ring-white/20 transition-all duration-300" />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── WHY TREVINX ── */}
      <section className="bg-[#351823] py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="reveal-left">
              <div className="inline-flex items-center gap-1.5 bg-white/10 text-white text-xs font-bold px-3 py-1.5 rounded-full mb-6">
                🔧 WHY TREVOS
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">
                Travel with a team that<br />genuinely cares.
              </h2>
              <p className="text-white/70 text-sm leading-relaxed mb-6">
                We're not just a booking platform — we're your travel companions. From the moment you enquire to the day you return home, Trevos is with you every step of the way.
              </p>
              <ul className="space-y-3 mb-8">
                {WHY_BULLETS.map((b) => (
                  <li key={b} className="flex items-center gap-3 text-sm text-white/80">
                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 text-white">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => navigate('/about')}
                className="px-6 py-3 rounded-xl text-sm font-bold text-[#351823] bg-white hover:bg-gray-100 transition-all hover:-translate-y-0.5"
              >
                Our Story →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 reveal-right">
              {WHY_CARDS.map((c, i) => (
                <div
                  key={c.title}
                  className="why-card group relative rounded-2xl p-5 cursor-default overflow-hidden"
                  style={{ transitionDelay: `${i * 0.07}s` }}
                >
                  {/* glossy top-left shine */}
                  <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-white/10 blur-2xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
                  {/* bottom-right accent */}
                  <div className="absolute -bottom-4 -right-4 w-16 h-16 rounded-full bg-white/5 blur-xl pointer-events-none" />

                  <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-white/25 transition-all duration-300 shadow-lg mb-4">
                      {c.svg}
                    </div>
                    <h4 className="text-white font-bold text-sm mb-2 leading-snug">{c.title}</h4>
                    <p className="text-white/55 text-xs leading-relaxed">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 reveal">
            <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-600 text-xs font-bold px-3 py-1.5 rounded-full mb-4">
              ⭐ REAL STORIES
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">What Our Travelers Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow relative reveal-scale" style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="absolute top-4 right-5 text-6xl text-[#351823]/20 font-serif leading-none select-none">"</div>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 relative z-10">{t.text}</p>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-full ${t.color} text-white flex items-center justify-center font-bold text-sm flex-shrink-0`}>
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">{t.name}</div>
                    <div className="text-gray-400 text-xs">{t.role}</div>
                  </div>
                </div>
                <div className="text-amber-400 text-sm tracking-wide">★★★★★</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 px-6 bg-white border-t border-gray-100">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 bg-[#351823]/10 text-[#351823] text-xs font-bold px-3 py-1.5 rounded-full mb-6">
            LET'S PLAN YOUR NEXT TRIP
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">Ready to Pack Your Bags?</h2>
          <p className="text-gray-500 text-sm mb-8 leading-relaxed">
            Let Trevos handle every detail while you focus on making memories. Your perfect trip is just one click away.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/search')}
              className="px-8 py-3.5 rounded-xl text-sm font-bold text-white bg-[#351823] hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 w-full sm:w-auto"
            >
              Explore Packages &#8594;
            </button>
            <a
              href={waUrl({ type: 'expert' })}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 rounded-xl text-sm font-bold text-gray-700 border border-gray-300 hover:border-gray-500 transition-colors w-full sm:w-auto text-center"
            >
              Talk to an Expert
            </a>
          </div>
        </div>
      </section>

    </div>
  )
}
