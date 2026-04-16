import { useState } from 'react'
import { waUrl } from '../lib/whatsapp.js'
import { useNavigate } from 'react-router-dom'
import { useReveal } from '../lib/useReveal.js'
import SEOHead from '../components/SEOHead.jsx'

/* ── SVG Icons ── */
const PinIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
)
const StarIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#fbbf24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
)
const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
)
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)
const HeartIcon = ({ filled }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? '#ef4444' : 'none'} stroke={filled ? '#ef4444' : 'white'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
)
const ClockIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
)
const PackageIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
  </svg>
)

const DESTINATIONS = [
  { id: 1, name: 'Maldives', region: 'Asia', country: 'Indian Ocean', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80', price: 207499, rating: 4.9, packages: 18, season: 'Nov–Apr', tags: ['Honeymoon', 'Luxury', 'Snorkeling'], desc: 'Paradise of turquoise atolls & overwater villas', featured: true },
  { id: 2, name: 'Bali', region: 'Asia', country: 'Indonesia', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80', price: 89499, rating: 4.8, packages: 24, season: 'Apr–Oct', tags: ['Spiritual', 'Adventure', 'Beaches'], desc: 'Island of Gods, temples, terraces & surf', featured: false },
  { id: 3, name: 'Santorini', region: 'Europe', country: 'Greece', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80', price: 187499, rating: 4.9, packages: 12, season: 'Jun–Sep', tags: ['Romantic', 'Views', 'Wine'], desc: 'Whitewashed cliffs, blue domes & golden sunsets', featured: true },
  { id: 4, name: 'Kyoto', region: 'Asia', country: 'Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80', price: 289999, rating: 4.9, packages: 9, season: 'Mar–May, Oct–Nov', tags: ['Culture', 'Heritage', 'Food'], desc: 'Ancient temples framed in cherry blossom haze', featured: false },
  { id: 5, name: 'Dubai', region: 'Middle East', country: 'UAE', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80', price: 112499, rating: 4.7, packages: 21, season: 'Oct–Apr', tags: ['Shopping', 'Luxury', 'Family'], desc: 'Skyline of the future, soul of the desert', featured: false },
  { id: 6, name: 'Swiss Alps', region: 'Europe', country: 'Switzerland', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80', price: 345999, rating: 4.8, packages: 11, season: 'Dec–Mar, Jun–Sep', tags: ['Adventure', 'Skiing', 'Nature'], desc: 'Snow peaks, emerald lakes & pure mountain air', featured: true },
  { id: 7, name: 'Thailand', region: 'Asia', country: 'South-East Asia', image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80', price: 74999, rating: 4.7, packages: 28, season: 'Nov–Apr', tags: ['Budget', 'Food', 'Beaches'], desc: 'Temples, beaches & vibrant street life', featured: false },
  { id: 8, name: 'Amalfi Coast', region: 'Europe', country: 'Italy', image: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=800&q=80', price: 212499, rating: 4.8, packages: 8, season: 'May–Sep', tags: ['Scenic', 'Romantic', 'Food'], desc: 'Cliff villages clinging above cobalt seas', featured: false },
  { id: 9, name: 'Rajasthan', region: 'Asia', country: 'India', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80', price: 65499, rating: 4.6, packages: 18, season: 'Oct–Mar', tags: ['Heritage', 'Culture', 'Forts'], desc: 'Royal forts, desert dunes & Mughal splendour', featured: false },
  { id: 10, name: 'New Zealand', region: 'Oceania', country: 'Oceania', image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800&q=80', price: 389999, rating: 4.9, packages: 7, season: 'Dec–Feb', tags: ['Adventure', 'Nature', 'Hiking'], desc: 'Fjords, volcanoes & untouched wilderness', featured: false },
  { id: 11, name: 'Morocco', region: 'Middle East', country: 'North Africa', image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80', price: 98499, rating: 4.6, packages: 10, season: 'Mar–May, Sep–Nov', tags: ['Culture', 'Desert', 'Food'], desc: 'Ancient medinas, riads & golden Saharan dunes', featured: false },
  { id: 12, name: 'Patagonia', region: 'Americas', country: 'Argentina & Chile', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', price: 412999, rating: 4.8, packages: 5, season: 'Nov–Mar', tags: ['Extreme', 'Hiking', 'Nature'], desc: 'The end of the world — the beginning of wonder', featured: false },
]

const REGIONS = ['All', 'Asia', 'Europe', 'Middle East', 'Americas', 'Oceania']
const MOODS = ['All', 'Honeymoon', 'Adventure', 'Luxury', 'Budget', 'Heritage', 'Beaches', 'Nature']

const TRAVEL_MOODS = [
  { label: 'Romance', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80', tag: 'Honeymoon' },
  { label: 'Adventure', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&q=80', tag: 'Adventure' },
  { label: 'Family', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', tag: 'Family' },
  { label: 'Luxury', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80', tag: 'Luxury' },
  { label: 'Culture', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80', tag: 'Culture' },
  { label: 'Nature', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', tag: 'Nature' },
]

export default function DestinationsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [region, setRegion] = useState('All')
  const [mood, setMood] = useState('All')
  const [wishlist, setWishlist] = useState(new Set())
  useReveal()

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filtered = DESTINATIONS.filter((d) => {
    const matchRegion = region === 'All' || d.region === region
    const matchMood = mood === 'All' || d.tags.some((t) => t.toLowerCase() === mood.toLowerCase())
    const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase())
    return matchRegion && matchMood && matchSearch
  })

  const featured = DESTINATIONS.filter((d) => d.featured).slice(0, 3)

  return (
    <div className="bg-white min-h-screen">
      <SEOHead
        title="Explore Destinations — Maldives, Bali, Santorini & More"
        description="Explore 200+ luxury travel destinations worldwide. From Maldives overwater villas to Swiss Alps ski resorts — find your perfect destination with Trevos."
        path="/destinations"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Trevos Destinations',
          description: 'Luxury travel destinations curated by Trevos',
          url: 'https://www.trevos.in/destinations',
        }}
      />
      {/* ── CINEMATIC HERO ── */}
      <section className="relative min-h-[85vh] flex items-end overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1800&q=85"
          alt="Destinations"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* layered depth gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#351823] via-[#351823]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#351823]/60 to-transparent" />

        {/* Floating stat cards — top right */}
        <div className="absolute top-1/4 right-8 hidden lg:flex flex-col gap-3">
          {[
            { label: 'Destinations', value: '200+' },
            { label: 'Happy Travelers', value: '50K+' },
            { label: 'Avg Rating', value: '4.9 ★' },
          ].map((s) => (
            <div key={s.label}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-5 py-3 text-right"
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.25)' }}>
              <div className="text-white font-black text-lg leading-none">{s.value}</div>
              <div className="text-white/50 text-[10px] uppercase tracking-widest mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bottom content */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-16">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/80 text-[11px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full mb-6 reveal">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
            {DESTINATIONS.length} Destinations Worldwide
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.02] mb-5 reveal reveal-delay-1">
            The World is<br />
            <span className="text-white/30">Waiting</span>{' '}
            <span className="relative inline-block text-white">
              for You
              <span className="absolute -bottom-1 left-0 right-0 h-[3px] bg-amber-400 rounded-full" />
            </span>
          </h1>

          <p className="text-white/60 text-base max-w-lg leading-relaxed mb-10 reveal reveal-delay-2">
            From Himalayan peaks to tropical atolls — explore every corner of the planet with Trevos's handcrafted itineraries.
          </p>

          {/* Frosted search bar */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-2 flex items-center gap-2 max-w-lg shadow-2xl reveal reveal-delay-3">
            <div className="flex-1 flex items-center gap-3 px-3 text-white/50">
              <SearchIcon />
              <input
                type="text"
                placeholder="Search destinations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/40 text-sm outline-none py-2"
              />
            </div>
            <button
              onClick={() => document.getElementById('all-destinations')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-3 rounded-xl bg-white text-[#351823] text-sm font-black hover:bg-gray-100 transition-colors flex-shrink-0"
            >
              Explore
            </button>
          </div>
        </div>
      </section>


      {/* ── FEATURED DESTINATIONS ── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-10 reveal">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#351823]/8 text-[#351823] text-[10px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full mb-3 border border-[#351823]/10">
                Editor's Picks
              </div>
              <h2 className="text-4xl font-black text-gray-900">Featured Destinations</h2>
              <p className="text-gray-400 text-sm mt-1 max-w-sm">Handpicked gems by our travel experts for unforgettable experiences.</p>
            </div>
            <button
              onClick={() => document.getElementById('all-destinations')?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:border-[#351823] hover:text-[#351823] transition-all"
            >
              All Destinations <ArrowIcon />
            </button>
          </div>

          {/* Asymmetric 3-panel grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ height: 'auto' }}>

            {/* Large left card */}
            {featured[0] && (
              <div className="md:col-span-2 relative rounded-3xl overflow-hidden cursor-pointer group reveal-left" style={{ minHeight: '480px' }}
                onClick={() => navigate(`/destinations/${featured[0].id}`)}>
                <img src={featured[0].image} alt={featured[0].name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                {/* Wishlist */}
                <button onClick={(e) => { e.stopPropagation(); toggleWishlist(featured[0].id) }}
                  className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-colors border border-white/20">
                  <HeartIcon filled={wishlist.has(featured[0].id)} />
                </button>

                {/* Featured badge */}
                <div className="absolute top-5 left-5 bg-amber-400 text-black text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wide">
                  Featured
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-7">
                  <div className="flex gap-2 mb-3">
                    {featured[0].tags.slice(0, 2).map((t) => (
                      <span key={t} className="bg-white/15 backdrop-blur-sm text-white text-[10px] font-semibold px-3 py-1 rounded-full border border-white/20">{t}</span>
                    ))}
                  </div>
                  <h3 className="text-4xl font-black text-white mb-1">{featured[0].name}</h3>
                  <div className="flex items-center gap-1.5 text-white/60 text-xs mb-1">
                    <PinIcon />{featured[0].country}
                  </div>
                  <p className="text-white/50 text-sm mb-5">{featured[0].desc}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white/50 text-[10px] uppercase tracking-widest">From</div>
                      <div className="text-white font-black text-2xl">₹{featured[0].price.toLocaleString('en-IN')}</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/destinations/${featured[0].id}`) }}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#351823] text-sm font-black hover:bg-gray-100 transition-all hover:-translate-y-0.5 shadow-lg">
                      Explore <ArrowIcon />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Two stacked right cards */}
            <div className="md:col-span-1 flex flex-col gap-4 reveal-right">
              {featured.slice(1, 3).map((d) => (
                <div key={d.id} className="relative rounded-3xl overflow-hidden cursor-pointer group flex-1" style={{ minHeight: '228px' }}
                  onClick={() => navigate(`/destinations/${d.id}`)}>
                  <img src={d.image} alt={d.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <button onClick={(e) => { e.stopPropagation(); toggleWishlist(d.id) }}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-colors border border-white/20">
                    <HeartIcon filled={wishlist.has(d.id)} />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="text-xl font-black text-white mb-0.5">{d.name}</h3>
                    <div className="flex items-center gap-1.5 text-white/60 text-xs mb-3">
                      <PinIcon />{d.country}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-white font-black text-base">₹{d.price.toLocaleString('en-IN')}</div>
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/destinations/${d.id}`) }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#351823] text-xs font-black hover:bg-gray-100 transition-all">
                        Explore <ArrowIcon />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>


      {/* ── ALL DESTINATIONS ── */}
      <section id="all-destinations" className="bg-gray-50 py-20 px-6">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-12 reveal">
            <div className="inline-flex items-center gap-2 bg-[#351823]/8 text-[#351823] text-[10px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full mb-4 border border-[#351823]/10">
              Explore All
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-2">All Destinations</h2>
            <p className="text-gray-400 text-sm max-w-md mx-auto">Click any destination to explore highlights, packages, climate, and more.</p>
          </div>

          {/* Region filter */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            {REGIONS.map((r) => (
              <button key={r} onClick={() => setRegion(r)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                  region === r
                    ? 'bg-[#351823] text-white shadow-lg shadow-[#351823]/20'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-[#351823]/30 hover:text-[#351823]'
                }`}>
                {r}
              </button>
            ))}
          </div>

          {/* Mood filter */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {MOODS.map((m) => (
              <button key={m} onClick={() => setMood(m)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  mood === m
                    ? 'bg-[#351823] text-white shadow-md shadow-[#351823]/20'
                    : 'bg-white border border-gray-200 text-gray-500 hover:border-[#351823]/30 hover:text-[#351823]'
                }`}>
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#351823] inline-block" />
            Showing <span className="font-bold text-gray-700 mx-1">{filtered.length}</span> destinations
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((d, i) => (
              <div key={d.id}
                className={`bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-400 hover:-translate-y-1.5 group flex flex-col border border-gray-100 reveal reveal-delay-${Math.min((i % 4) + 1, 5)}`}>

                {/* Image */}
                <div className="relative h-48 overflow-hidden flex-shrink-0 cursor-pointer"
                  onClick={() => navigate(`/destinations/${d.id}`)}>
                  <img src={d.image} alt={d.name} className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-600" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />

                  {d.featured && (
                    <div className="absolute top-3 left-3 bg-amber-400 text-black text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wide">
                      Featured
                    </div>
                  )}

                  <button onClick={(e) => { e.stopPropagation(); toggleWishlist(d.id) }}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-colors border border-white/20">
                    <HeartIcon filled={wishlist.has(d.id)} />
                  </button>

                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-base font-black text-white leading-tight">{d.name}</h3>
                    <div className="flex items-center gap-1 text-white/60 text-xs mt-0.5">
                      <PinIcon />{d.country}
                    </div>
                  </div>

                  {/* Rating badge */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <StarIcon size={9} />{d.rating}
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-gray-400 text-xs leading-relaxed mb-3">{d.desc}</p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {d.tags.map((t) => (
                      <span key={t} className="bg-[#351823]/6 text-[#351823] text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-[#351823]/10">{t}</span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-gray-400 mb-4">
                    <span className="flex items-center gap-1 text-[#351823]"><ClockIcon /><span className="text-gray-400">{d.season}</span></span>
                    <span className="flex items-center gap-1 text-green-600"><PackageIcon /><span className="text-gray-400">{d.packages} pkgs</span></span>
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
                    <div>
                      <div className="text-[10px] text-gray-400 uppercase tracking-widest">From</div>
                      <div className="text-gray-900 font-black text-base">₹{d.price.toLocaleString('en-IN')}</div>
                    </div>
                    <button onClick={() => navigate(`/destinations/${d.id}`)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#351823] text-white text-xs font-bold hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 shadow-md shadow-[#351823]/20">
                      Explore <ArrowIcon />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <SearchIcon />
              </div>
              <p className="text-gray-400 text-sm">No destinations match your filters. Try adjusting them.</p>
            </div>
          )}
        </div>
      </section>


      {/* ── TRAVEL MOOD ── */}
      <section className="bg-[#351823] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 reveal">
            <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 text-[10px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full mb-4 border border-white/15">
              Not Sure Where to Go?
            </div>
            <h2 className="text-4xl font-black text-white mb-3">Find Your Travel Mood</h2>
            <p className="text-white/40 text-sm max-w-sm mx-auto">Every journey begins with a feeling. Pick yours.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {TRAVEL_MOODS.map((m, i) => (
              <div key={m.label}
                onClick={() => { setMood(m.tag); document.getElementById('all-destinations')?.scrollIntoView({ behavior: 'smooth' }) }}
                className={`relative rounded-2xl overflow-hidden cursor-pointer group h-56 md:h-64 reveal reveal-delay-${Math.min(i + 1, 5)}`}>
                <img src={m.image} alt={m.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent group-hover:from-black/90 transition-all duration-300" />
                {/* shimmer top line */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

                <div className="absolute inset-0 flex flex-col items-center justify-end pb-5 px-3">
                  <div className="w-6 h-px bg-white/40 mb-3 group-hover:w-10 transition-all duration-300" />
                  <span className="text-white font-bold text-sm tracking-wide text-center">{m.label}</span>
                  <div className="flex items-center gap-1 text-white/0 group-hover:text-white/60 text-[10px] mt-1.5 transition-all duration-300 font-semibold">
                    Explore <ArrowIcon />
                  </div>
                </div>

                {/* hover ring */}
                <div className="absolute inset-0 rounded-2xl ring-1 ring-white/0 group-hover:ring-white/20 transition-all duration-300" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80" alt="Beach"
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#351823]/80" />
        <div className="relative z-10 py-24 px-6 text-center">
          <div className="max-w-xl mx-auto reveal">
            <div className="text-white/50 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">Start Your Journey</div>
            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">Ready to Pack<br />Your Bags?</h2>
            <p className="text-white/60 text-sm leading-relaxed mb-10">
              Our experts craft bespoke itineraries around your schedule, budget, and dreams.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => navigate('/packages')}
                className="px-8 py-4 rounded-xl text-sm font-bold text-[#351823] bg-white hover:bg-gray-50 transition-all hover:-translate-y-0.5 shadow-lg w-full sm:w-auto">
                Browse Packages
              </button>
              <a href={waUrl({ type: 'expert' })} target="_blank" rel="noopener noreferrer"
                className="px-8 py-4 rounded-xl text-sm font-bold text-white border border-white/30 hover:bg-white/10 transition-all w-full sm:w-auto text-center">
                Talk to an Expert
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
