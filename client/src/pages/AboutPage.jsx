import { useState } from 'react'
import { waUrl } from '../lib/whatsapp.js'
import { useNavigate } from 'react-router-dom'
import { useReveal } from '../lib/useReveal.js'
import SEOHead from '../components/SEOHead.jsx'

const STATS = [
  { value: '500+', label: 'Happy Travelers', sub: 'and counting' },
  { value: '50+', label: 'Destinations', sub: 'worldwide' },
  { value: '2026', label: 'Est. in Gujarat', sub: 'Ahmedabad' },
  { value: '4.9★', label: 'Avg. Rating', sub: 'verified reviews' },
]

const TIMELINE = [
  { id: 'founded', year: '2026', label: 'Founded', title: 'Trevos is Born', desc: 'Sandeep Prajapati started Trevos from a single desk in Ahmedabad with a vision to make travel personal again — not transactional.' },
  { id: 'first100', year: '2026', label: 'First 100', title: 'First 100 Travelers', desc: 'Reached the first 100 happy traveler milestone and began expanding to destinations across India and Asia.' },
  { id: 'growing', year: '2026', label: 'Growing', title: 'Growing Fast', desc: "Recognized as one of Gujarat's most promising new travel agencies, building a loyal community of explorers." },
  { id: 'digital', year: '2026', label: 'Digital', title: 'Going Digital', desc: 'Launched the Trevos platform online, making it easier than ever for travelers to discover and book dream trips.' },
  { id: 'journey', year: 'Now', label: 'Today', title: 'The Journey Continues', desc: 'Our most meaningful milestone: every traveler who trusts Trevos with their next adventure.' },
]

const VALUES = [
  {
    title: 'People First',
    desc: 'Every decision starts with our travelers. Your joy is our purpose.',
    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  },
  {
    title: 'Trustworthiness',
    desc: 'Transparent pricing, honest reviews, and zero surprises ever.',
    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  },
  {
    title: 'Craftsmanship',
    desc: 'Every itinerary is hand-crafted with care, precision, and love.',
    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>,
  },
  {
    title: 'Global Mindset',
    desc: 'We celebrate every culture and build bridges across the world.',
    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  },
]

const FOUNDER_BULLETS = [
  'Hand-picked destinations across 6 continents',
  'Personally approves every new partner hotel',
  'Advocates for sustainable and responsible travel',
  'Mentors the next generation of travel professionals',
]

export default function AboutPage() {
  const navigate = useNavigate()
  const [activeId, setActiveId] = useState('founded')
  const active = TIMELINE.find((t) => t.id === activeId) || TIMELINE[0]
  useReveal()

  return (
    <div className="bg-white min-h-screen">
      <SEOHead
        title="About Trevos — Our Story, Mission & Team"
        description="Learn about Trevos — founded in 2026 by Sandeep Prajapati in Ahmedabad. We craft premium luxury travel experiences for discerning travelers across India and beyond."
        path="/about"
      />
      {/* ── CINEMATIC HERO ── */}
      <section className="relative h-[92vh] min-h-[600px] flex items-end overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=80"
          alt="Trevos — About Us"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

        {/* top-left label */}
        <div className="absolute top-24 left-8 md:left-16 z-10">
          <div className="flex items-center gap-2 text-white/60 text-xs font-semibold tracking-[0.25em] uppercase">
            <span className="w-8 h-px bg-white/40" />
            Our Story
          </div>
        </div>

        {/* bottom content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-8 md:px-16 pb-16 md:pb-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.05] mb-6 tracking-tight">
              Travel that<br />
              <span className="text-amber-300">transforms,</span><br />
              not just transports.
            </h1>
            <p className="text-white/65 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
              Since 2026, Trevos has been turning travel dreams into unforgettable memories — one perfectly curated itinerary at a time.
            </p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/search')}
                className="px-7 py-3.5 rounded-full text-sm font-bold text-[#351823] bg-white hover:bg-gray-100 transition-all hover:-translate-y-0.5 shadow-lg"
              >
                Explore Packages →
              </button>
              <a
                href={waUrl({ type: 'expert' })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 rounded-full text-sm font-bold text-white border border-white/30 hover:border-white transition-colors"
              >
                Talk to Us
              </a>
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <div className="absolute bottom-6 right-8 z-10 flex flex-col items-center gap-1.5 text-white/40">
          <div className="w-px h-10 bg-white/20" />
          <span className="text-[10px] tracking-widest uppercase rotate-90 origin-center mt-2">Scroll</span>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="bg-[#351823] py-10 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-0">
          {STATS.map((s, i) => (
            <div key={s.label} className={`flex flex-col items-center text-center py-4 ${i < 3 ? 'md:border-r border-white/15' : ''}`}>
              <div className="text-white font-black text-3xl mb-0.5">{s.value}</div>
              <div className="text-white/80 text-xs font-semibold">{s.label}</div>
              <div className="text-white/35 text-[10px] mt-0.5">{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOUNDER ── */}
      <section className="bg-white py-24 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

          {/* Photo side */}
          <div className="relative flex justify-center lg:justify-start reveal-left">
            {/* large maroon block */}
            <div className="absolute top-6 left-6 w-72 h-[360px] rounded-3xl bg-[#351823]" />

            {/* photo */}
            <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border-4 border-white" style={{ width: '260px', height: '340px' }}>
              <img
                src="/founder.jpg"
                alt="Sandeep Prajapati — Founder, Trevos"
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* name card */}
            <div className="absolute -bottom-5 left-10 z-20 bg-white rounded-2xl shadow-xl px-5 py-3.5 border border-gray-100">
              <div className="font-black text-gray-900 text-sm">Sandeep Prajapati</div>
              <div className="text-[#351823] text-xs font-semibold mt-0.5">Founder &amp; CEO, Trevos</div>
              <div className="text-gray-400 text-[10px] mt-0.5">Ahmedabad, Gujarat · Est. 2026</div>
            </div>

            {/* quote card */}
            <div className="absolute -top-5 right-0 lg:-right-4 bg-[#351823] rounded-2xl shadow-xl p-4 max-w-[190px] z-20">
              <div className="text-white/30 text-4xl font-serif leading-none mb-1">"</div>
              <p className="text-white/85 text-xs leading-relaxed italic">
                Travel is the only thing you buy that makes you richer.
              </p>
              <p className="text-white/50 text-[10px] font-bold mt-2">— Sandeep</p>
            </div>
          </div>

          {/* Text side */}
          <div className="reveal-right">
            <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-600 text-xs font-bold px-3 py-1.5 rounded-full mb-6 border border-amber-100 tracking-widest uppercase">
              Meet the Founder
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-6 leading-tight">
              Built by a traveler,<br />for travelers.
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              Sandeep Prajapati founded Trevos in 2026 with a vision to make travel personal, affordable, and extraordinary for everyone. Based in Ahmedabad, Gujarat, he saw a gap in the market for a travel agency that truly cared about its customers.
            </p>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              Having personally explored destinations across India and beyond, Sandeep built Trevos on a foundation of genuine care, meticulous curation, and the belief that the best travel moments are the ones you could never have planned on your own.
            </p>

            <ul className="space-y-3 mb-8">
              {FOUNDER_BULLETS.map((b) => (
                <li key={b} className="flex items-center gap-3 text-sm text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-[#351823] flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              {['LinkedIn', 'Twitter', 'Instagram'].map((s) => (
                <a key={s} href="#" className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:border-[#351823] hover:text-[#351823] transition-all">
                  {s}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TIMELINE ── */}
      <section className="bg-[#351823] py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14 reveal">
            <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 text-xs font-bold px-4 py-1.5 rounded-full mb-5 border border-white/15 tracking-widest uppercase">
              Our Journey
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Our Story So Far</h2>
            <p className="text-white/45 text-sm max-w-md mx-auto">From a single desk in Ahmedabad to a growing travel company trusted across India.</p>
          </div>

          {/* Tab pills */}
          <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
            {TIMELINE.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  activeId === t.id
                    ? 'bg-white text-[#351823] shadow-lg'
                    : 'bg-white/10 text-white/60 border border-white/15 hover:bg-white/15 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Active card */}
          <div className="max-w-2xl mx-auto">
            <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-sm">
              <div className="bg-white/10 px-6 py-3 flex items-center gap-3 border-b border-white/10">
                <span className="text-white/40 text-xs font-bold tracking-widest uppercase">{active.year}</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span className="text-white/40 text-xs font-bold tracking-widest uppercase">{active.label}</span>
              </div>
              <div className="p-8 flex items-start gap-5">
                <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-white font-black text-lg flex-shrink-0">
                  {TIMELINE.findIndex((t) => t.id === activeId) + 1}
                </div>
                <div>
                  <h3 className="text-xl font-black text-white mb-3">{active.title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{active.desc}</p>
                </div>
              </div>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2 mt-5 justify-center">
              {TIMELINE.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveId(t.id)}
                  className={`rounded-full transition-all duration-300 ${activeId === t.id ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/25'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CORE VALUES ── */}
      <section className="bg-white py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14 reveal">
            <div className="inline-flex items-center gap-2 bg-[#351823]/8 text-[#351823] text-xs font-bold px-4 py-1.5 rounded-full mb-5 border border-[#351823]/12 tracking-widest uppercase">
              What We Stand For
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">Our Core Values</h2>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              The principles that guide every decision we make, from itinerary design to customer support.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map((v, i) => (
              <div
                key={v.title}
                className="why-card reveal-scale group relative rounded-2xl p-6 cursor-default overflow-hidden"
                style={{ transitionDelay: `${i * 0.07}s` }}
              >
                <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-white/10 blur-2xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-white/25 transition-all duration-300 text-white">
                    {v.svg}
                  </div>
                  <h4 className="font-bold text-white text-sm mb-2">{v.title}</h4>
                  <p className="text-white/55 text-xs leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-28 px-6 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80"
          alt="CTA background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#351823]/85" />
        <div className="relative z-10 max-w-2xl mx-auto text-center reveal">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 text-xs font-bold px-4 py-1.5 rounded-full mb-6 border border-white/15 tracking-widest uppercase">
            Let's Go
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-5 leading-tight">Ready to start<br />your journey?</h2>
          <p className="text-white/55 text-sm mb-10 leading-relaxed max-w-md mx-auto">
            Join hundreds of travelers who have discovered the Trevos difference. Your perfect trip is just one click away.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/search')}
              className="px-8 py-3.5 rounded-full text-sm font-bold text-[#351823] bg-white hover:bg-gray-100 transition-all hover:-translate-y-0.5 shadow-lg w-full sm:w-auto"
            >
              Explore Packages →
            </button>
            <a
              href={waUrl({ type: 'expert' })}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 rounded-full text-sm font-bold text-white border border-white/30 hover:border-white transition-colors w-full sm:w-auto text-center"
            >
              Contact Our Team
            </a>
          </div>
        </div>
      </section>

    </div>
  )
}
