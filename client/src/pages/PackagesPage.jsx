import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { waUrl } from '../lib/whatsapp.js'
import api from '../lib/api.js'
import { useReveal } from '../lib/useReveal.js'
import PageLoader from '../components/PageLoader.jsx'
import SEOHead from '../components/SEOHead.jsx'

const CATEGORIES = ['All', 'Honeymoon', 'Leisure', 'Adventure', 'Cultural', 'Family']
const SORT_OPTIONS = ['Recommended', 'Price: Low to High', 'Price: High to Low', 'Top Rated', 'Most Reviewed']
const DURATIONS = ['Any', '1–3 Days', '4–6 Days', '7–10 Days', '11+ Days']
const RATINGS = ['Any', '4.5+', '4.0+', '3.5+']

const TRUST_STATS = [
  { label: 'PACKAGES FROM', value: '₹42,999' },
  { label: 'AVG. RATING', value: '4.8 / 5.0' },
  { label: 'TRAVELERS SERVED', value: '50,000+' },
  { label: 'MONEY-BACK', value: 'Guaranteed' },
]

const DUMMY_PACKAGES = [
  { id: '1', title: 'Maldives Overwater Escape', location: 'North Male Atoll, Maldives', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80', price: 207499, originalPrice: 238624, rating: 4.9, reviews: 847, duration: '7D/6N', badge: 'HONEYMOON', badgeColor: 'bg-[#351823]', category: 'Honeymoon' },
  { id: '2', title: 'Bali Spiritual Retreat', location: 'Ubud & Seminyak, Bali', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80', price: 89499, originalPrice: 102924, rating: 4.8, reviews: 612, duration: '6D/5N', badge: 'LEISURE', badgeColor: 'bg-[#351823]', category: 'Leisure' },
  { id: '3', title: 'Swiss Alps Adventure', location: 'Interlaken & Zermatt, Switzerland', image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80', price: 345999, originalPrice: 397899, rating: 4.9, reviews: 389, duration: '9D/8N', badge: 'ADVENTURE', badgeColor: 'bg-[#351823]', category: 'Adventure' },
  { id: '4', title: 'Kerala Backwaters Bliss', location: 'Alleppey & Munnar, Kerala', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80', price: 42999, originalPrice: 49449, rating: 4.6, reviews: 694, duration: '5D/4N', badge: 'LEISURE', badgeColor: 'bg-[#351823]', category: 'Leisure' },
  { id: '5', title: 'Dubai Gold & Glamour', location: 'Downtown & Palm Jumeirah, Dubai', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80', price: 112499, originalPrice: 129374, rating: 4.7, reviews: 815, duration: '5D/4N', badge: 'PREMIUM', badgeColor: 'bg-[#351823]', category: 'Leisure' },
  { id: '6', title: 'Amazon Jungle Expedition', location: 'Manaus, Brazil', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80', price: 174999, originalPrice: 201249, rating: 4.6, reviews: 187, duration: '7D/6N', badge: 'ADVENTURE', badgeColor: 'bg-[#351823]', category: 'Adventure' },
  { id: '7', title: 'Santorini Honeymoon', location: 'Oia & Fira, Greece', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80', price: 187499, originalPrice: 215624, rating: 4.9, reviews: 523, duration: '6D/5N', badge: 'HONEYMOON', badgeColor: 'bg-[#351823]', category: 'Honeymoon' },
  { id: '8', title: 'Rajasthan Royal Tour', location: 'Jaipur, Jodhpur & Udaipur', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80', price: 65499, originalPrice: 75324, rating: 4.7, reviews: 441, duration: '8D/7N', badge: 'HERITAGE', badgeColor: 'bg-[#351823]', category: 'Leisure' },
  { id: '9', title: 'Kyoto Family Explorer', location: 'Kyoto & Osaka, Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80', price: 289999, originalPrice: 333499, rating: 4.8, reviews: 298, duration: '10D/9N', badge: 'FAMILY', badgeColor: 'bg-[#351823]', category: 'Leisure' },
]

/* ── SVG Icons ── */
const PinIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
)
const StarIcon = ({ size = 11 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#fbbf24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </svg>
)
const ClockIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
)
const HeartIcon = ({ filled }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? '#ef4444' : 'none'} stroke={filled ? '#ef4444' : 'white'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
)
const ArrowIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
)
const FilterIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
  </svg>
)
const ChevronIcon = ({ open }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

/* Sidebar filter section */
function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100 pb-5 mb-5 last:border-0 last:mb-0 last:pb-0">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between mb-3 group">
        <span className="text-[11px] font-black text-gray-500 uppercase tracking-[0.15em]">{title}</span>
        <span className="text-gray-400 group-hover:text-gray-600 transition-colors"><ChevronIcon open={open} /></span>
      </button>
      {open && children}
    </div>
  )
}

export default function PackagesPage() {
  const navigate = useNavigate()
  const [allPackages, setAllPackages] = useState(DUMMY_PACKAGES)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('Recommended')
  const [showSort, setShowSort] = useState(false)
  const [wishlist, setWishlist] = useState(new Set())
  const [visible, setVisible] = useState(6)
  const [loading, setLoading] = useState(false)
  const [priceRange, setPriceRange] = useState([0, 500000])
  const [duration, setDuration] = useState('Any')
  const [minRating, setMinRating] = useState('Any')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  useReveal()

  useEffect(() => {
    api.get('/api/packages?limit=100')
      .then(({ data }) => {
        const list = data.packages || data
        if (list.length > 0) {
          setAllPackages(list.map((p) => ({
            id: p._id,
            title: p.title,
            location: p.destination,
            image: p.images?.[0] || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80',
            price: p.price,
            originalPrice: Math.round(p.price * 1.15),
            rating: p.averageRating || 4.5,
            reviews: p.reviewCount || 0,
            duration: p.duration ? `${p.duration}D/${p.duration - 1}N` : '—',
            badge: p.type?.replace('_', ' ').toUpperCase() || 'PACKAGE',
            badgeColor: 'bg-[#351823]',
            category: p.type === 'tour' ? 'Leisure' : p.type === 'hotel' ? 'Leisure' : 'Adventure',
            includes: [p.destination, p.type?.replace('_', ' ')].filter(Boolean),
          })))
        }
      })
      .catch(() => {})
  }, [])

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const filtered = useMemo(() => {
    let list = allPackages.filter((p) => {
      const matchCat = category === 'All' || p.category === category
      const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.location?.toLowerCase().includes(search.toLowerCase())
      const matchPrice = p.price >= priceRange[0] && p.price <= priceRange[1]
      const matchDuration = duration === 'Any' || (() => {
        const d = parseInt(p.duration) || 0
        if (duration === '1–3 Days') return d >= 1 && d <= 3
        if (duration === '4–6 Days') return d >= 4 && d <= 6
        if (duration === '7–10 Days') return d >= 7 && d <= 10
        if (duration === '11+ Days') return d >= 11
        return true
      })()
      const matchRating = minRating === 'Any' || p.rating >= parseFloat(minRating)
      return matchCat && matchSearch && matchPrice && matchDuration && matchRating
    })
    if (sort === 'Price: Low to High') list = [...list].sort((a, b) => a.price - b.price)
    else if (sort === 'Price: High to Low') list = [...list].sort((a, b) => b.price - a.price)
    else if (sort === 'Top Rated') list = [...list].sort((a, b) => b.rating - a.rating)
    else if (sort === 'Most Reviewed') list = [...list].sort((a, b) => b.reviews - a.reviews)
    return list
  }, [allPackages, category, search, sort, priceRange, duration, minRating])

  const activeFilterCount = [
    category !== 'All',
    duration !== 'Any',
    minRating !== 'Any',
    priceRange[1] < 500000,
  ].filter(Boolean).length

  const resetFilters = () => {
    setCategory('All'); setDuration('Any'); setMinRating('Any'); setPriceRange([0, 500000]); setSearch('')
  }

  return (
    <div className="bg-white min-h-screen">
      <SEOHead
        title="Luxury Travel Packages — Holidays, Tours & Getaways"
        description="Browse Trevos's curated luxury travel packages — Maldives, Bali, Santorini, Dubai, Swiss Alps & more. Best prices, expert-crafted itineraries, WhatsApp booking."
        path="/packages"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Trevos Travel Packages',
          description: 'Luxury holiday packages curated by Trevos',
          url: 'https://www.trevos.in/packages',
        }}
      />      {/* ── HERO ── */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-[#351823]">

        {/* Full-bleed background image */}
        <img
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1800&q=85"
          alt="Travel"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />

        {/* Gradient overlays for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#351823] via-[#351823]/80 to-[#351823]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#351823] via-transparent to-transparent" />

        {/* Floating 3D photo cards — right side */}
        <div className="absolute right-0 top-0 bottom-0 w-[45%] hidden lg:flex items-center justify-center pr-12">
          <div className="relative w-full h-full flex items-center justify-center" style={{ perspective: '1000px' }}>

            {/* Back card */}
            <div className="absolute"
              style={{ transform: 'translateZ(-60px) translateX(60px) translateY(-30px) rotateY(-8deg) rotateX(4deg)', width: '260px', height: '340px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.5)', opacity: 0.6 }}>
              <img src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80" alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>

            {/* Middle card */}
            <div className="absolute"
              style={{ transform: 'translateZ(-20px) translateX(20px) translateY(20px) rotateY(-5deg) rotateX(2deg)', width: '280px', height: '360px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 50px 100px rgba(0,0,0,0.6)', opacity: 0.8 }}>
              <img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80" alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="text-white/60 text-[10px] uppercase tracking-widest mb-0.5">Destination</div>
                <div className="text-white font-bold text-sm">Swiss Alps</div>
              </div>
            </div>

            {/* Front card — main */}
            <div className="relative"
              style={{ transform: 'translateZ(40px) rotateY(-3deg) rotateX(1deg)', width: '300px', height: '380px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 60px 120px rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <img src="https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=600&q=80" alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

              {/* Price badge */}
              <div className="absolute top-4 right-4 bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl px-3 py-2 text-center">
                <div className="text-white/60 text-[9px] uppercase tracking-widest">From</div>
                <div className="text-white font-black text-base leading-none">₹42,999</div>
              </div>

              {/* Bottom info */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <div className="flex items-center gap-1 mb-1">
                  {[1,2,3,4,5].map(i => (
                    <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill="#fbbf24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  ))}
                  <span className="text-white/70 text-[10px] ml-1">4.9 · 2,400+ reviews</span>
                </div>
                <div className="text-white font-black text-lg leading-tight">Maldives Escape</div>
                <div className="text-white/60 text-xs mt-0.5">7 Days · All Inclusive</div>
              </div>
            </div>

            {/* Floating stat pill */}
            <div className="absolute top-[15%] left-[5%] bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3 flex items-center gap-3"
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <div className="w-8 h-8 rounded-xl bg-amber-400/20 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#fbbf24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              </div>
              <div>
                <div className="text-white font-black text-sm leading-none">4.8 / 5.0</div>
                <div className="text-white/50 text-[10px]">Avg. Rating</div>
              </div>
            </div>

            {/* Floating travelers pill */}
            <div className="absolute bottom-[18%] left-[2%] bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3"
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <div className="text-white font-black text-sm leading-none">50,000+</div>
              <div className="text-white/50 text-[10px]">Happy Travelers</div>
            </div>

          </div>
        </div>

        {/* Left content */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 py-24 lg:w-[55%]">

          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 text-white/80 text-[11px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full mb-7">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
            {filtered.length} Packages Available
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.02] mb-5">
            Find Your<br />
            <span className="relative inline-block">
              Perfect
              <span className="absolute -bottom-1 left-0 right-0 h-[3px] bg-amber-400 rounded-full opacity-80" />
            </span>
            <br />
            <span className="text-white/40">Journey</span>
          </h1>

          <p className="text-white/60 text-base leading-relaxed mb-10 max-w-md">
            Handcrafted itineraries for every travel style, budget, and dream destination.
          </p>

          {/* Premium search bar */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-2 flex items-center gap-2 max-w-lg shadow-2xl">
            <div className="flex-1 flex items-center gap-3 px-3">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="Search destinations, packages..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/40 text-sm outline-none py-2"
              />
            </div>
            <button className="px-6 py-3 rounded-xl bg-white text-[#351823] text-sm font-black hover:bg-gray-100 transition-colors flex-shrink-0">
              Search
            </button>
          </div>

          {/* Quick stat row */}
          <div className="flex items-center gap-6 mt-8 flex-wrap">
            {[
              { label: 'From', value: '₹42,999' },
              { label: 'Rating', value: '4.8★' },
              { label: 'Travelers', value: '50K+' },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2">
                <div className="w-px h-6 bg-white/20" />
                <div>
                  <div className="text-white/40 text-[10px] uppercase tracking-widest">{s.label}</div>
                  <div className="text-white font-black text-sm">{s.value}</div>
                </div>
              </div>
            ))}
          </div>

        </div>

      </section>

      {/* ── SIDEBAR + PACKAGES GRID ── */}
      <section className="bg-gray-50 py-10 px-6">
        <div className="max-w-7xl mx-auto">

          {/* Mobile filter toggle */}
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <div className="text-sm text-gray-500 font-medium">{filtered.length} packages found</div>
            <button onClick={() => setSidebarOpen(o => !o)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm">
              <FilterIcon /> Filters {activeFilterCount > 0 && <span className="w-5 h-5 rounded-full bg-[#351823] text-white text-[10px] font-black flex items-center justify-center">{activeFilterCount}</span>}
            </button>
          </div>

          <div className="flex gap-7 items-start">

            {/* ── SIDEBAR ── */}
            <aside className={`w-72 flex-shrink-0 ${sidebarOpen ? 'block' : 'hidden'} lg:block`}>
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">

                {/* Sidebar header */}
                <div className="bg-[#351823] px-6 py-5 flex items-center justify-between">
                  <div>
                    <div className="text-white/60 text-[10px] font-bold uppercase tracking-[0.18em] mb-0.5">Refine Results</div>
                    <div className="text-white font-black text-base">Filters</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeFilterCount > 0 && (
                      <button onClick={resetFilters}
                        className="text-white/60 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">
                        Clear all
                      </button>
                    )}
                    <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white">
                      <FilterIcon />
                    </div>
                  </div>
                </div>

                <div className="px-6 py-6">

                  {/* Category */}
                  <FilterSection title="Travel Style">
                    <div className="flex flex-col gap-1.5">
                      {CATEGORIES.map((c) => (
                        <button key={c} onClick={() => setCategory(c)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                            category === c
                              ? 'bg-[#351823] text-white shadow-md shadow-[#351823]/20'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}>
                          <span>{c}</span>
                          {category === c && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Price Range */}
                  <FilterSection title="Budget (₹)">
                    <div className="space-y-3">
                      <input type="range" min={0} max={500000} step={5000}
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                        className="w-full accent-[#351823] cursor-pointer"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">₹0</span>
                        <span className="text-sm font-black text-[#351823]">
                          Up to ₹{priceRange[1].toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[100000, 200000, 300000, 500000].map((v) => (
                          <button key={v} onClick={() => setPriceRange([0, v])}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                              priceRange[1] === v
                                ? 'bg-[#351823] text-white'
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                            }`}>
                            ₹{(v / 1000).toFixed(0)}K
                          </button>
                        ))}
                      </div>
                    </div>
                  </FilterSection>

                  {/* Duration */}
                  <FilterSection title="Duration">
                    <div className="flex flex-col gap-1.5">
                      {DURATIONS.map((d) => (
                        <button key={d} onClick={() => setDuration(d)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                            duration === d
                              ? 'bg-[#351823] text-white shadow-md shadow-[#351823]/20'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}>
                          <span>{d}</span>
                          {duration === d && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Rating */}
                  <FilterSection title="Minimum Rating">
                    <div className="flex flex-col gap-1.5">
                      {RATINGS.map((r) => (
                        <button key={r} onClick={() => setMinRating(r)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                            minRating === r
                              ? 'bg-[#351823] text-white shadow-md shadow-[#351823]/20'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}>
                          <span className="flex items-center gap-1.5">
                            {r !== 'Any' && <StarIcon size={10} />}
                            {r}
                          </span>
                          {minRating === r && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Trust badges */}
                  <div className="mt-2 rounded-2xl bg-[#351823]/4 border border-[#351823]/8 p-4 space-y-2.5">
                    {[
                      { icon: '✓', text: 'Best Price Guarantee' },
                      { icon: '✓', text: 'Free Cancellation' },
                      { icon: '✓', text: '24/7 Expert Support' },
                    ].map((b) => (
                      <div key={b.text} className="flex items-center gap-2.5 text-xs text-gray-600 font-medium">
                        <span className="w-4 h-4 rounded-full bg-[#351823] text-white text-[9px] font-black flex items-center justify-center flex-shrink-0">{b.icon}</span>
                        {b.text}
                      </div>
                    ))}
                  </div>

                </div>
              </div>
            </aside>

            {/* ── RIGHT: Sort bar + Grid ── */}
            <div className="flex-1 min-w-0">

              {/* Sort + results bar */}
              <div className="flex items-center justify-between mb-6 bg-white rounded-2xl border border-gray-100 px-5 py-3.5 shadow-sm">
                <div className="text-sm text-gray-500">
                  <span className="font-black text-gray-900">{filtered.length}</span> packages found
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 hidden sm:block">Sort by</span>
                  <div className="relative">
                    <button onClick={() => setShowSort(!showSort)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:border-[#351823]/30 transition-colors text-sm font-semibold text-gray-700">
                      {sort} <ChevronIcon open={showSort} />
                    </button>
                    {showSort && (
                      <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 min-w-[220px] overflow-hidden py-1">
                        {SORT_OPTIONS.map((o) => (
                          <button key={o} onClick={() => { setSort(o); setShowSort(false) }}
                            className={`w-full text-left px-5 py-3 text-sm transition-colors ${sort === o ? 'text-[#351823] font-black bg-[#351823]/4' : 'text-gray-700 hover:bg-gray-50'}`}>
                            {o}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Grid + empty state */}
              <PageLoader show={loading} />
              {!loading && filtered.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4 text-gray-400">
                    <FilterIcon />
                  </div>
                  <p className="text-gray-400 text-sm">No packages match your filters.</p>
                  <button onClick={resetFilters} className="mt-4 text-[#351823] text-sm font-bold hover:underline">Clear all filters</button>
                </div>
              )}
              {!loading && filtered.length > 0 && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-7">
                {filtered.slice(0, visible).map((pkg) => {
                  const discount = Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)
                  return (
                  <div key={pkg.id}
                    className="group relative flex flex-col cursor-pointer"
                    style={{ borderRadius: '28px', overflow: 'hidden', background: '#fff', boxShadow: '0 2px 16px rgba(53,24,35,0.07)', transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s ease' }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = '0 32px 64px rgba(53,24,35,0.18), 0 8px 24px rgba(0,0,0,0.1)' }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 16px rgba(53,24,35,0.07)' }}
                    onClick={() => navigate(`/packages/${pkg.id}`)}
                  >
                    {/* ── Full-bleed image ── */}
                    <div className="relative flex-shrink-0" style={{ height: '260px', overflow: 'hidden' }}>
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      {/* deep bottom gradient */}
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.18) 50%, transparent 100%)' }} />
                      {/* subtle top vignette */}
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 40%)' }} />

                      {/* Discount ribbon */}
                      {discount > 0 && (
                        <div className="absolute top-0 left-5"
                          style={{ background: '#351823', color: '#fff', fontSize: '10px', fontWeight: 900, padding: '6px 10px 10px', borderRadius: '0 0 10px 10px', letterSpacing: '0.05em', boxShadow: '0 4px 12px rgba(53,24,35,0.4)' }}>
                          {discount}% OFF
                        </div>
                      )}

                      {/* Wishlist */}
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleWishlist(pkg.id) }}
                        className="absolute top-4 right-4 flex items-center justify-center hover:scale-110 transition-transform"
                        style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)' }}
                      >
                        <HeartIcon filled={wishlist.has(pkg.id)} />
                      </button>

                      {/* Bottom-left: title + location */}
                      <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
                        <h3 className="text-white font-black text-lg leading-tight mb-1">{pkg.title}</h3>
                        <div className="flex items-center gap-1.5 text-white/65 text-xs">
                          <PinIcon /> {pkg.location}
                        </div>
                      </div>

                      {/* Bottom-right: rating */}
                      <div className="absolute bottom-5 right-5 flex items-center gap-1"
                        style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '999px', padding: '3px 9px' }}>
                        <StarIcon size={10} />
                        <span style={{ color: '#fff', fontSize: '11px', fontWeight: 700 }}>{pkg.rating}</span>
                      </div>
                    </div>

                    {/* ── Card body ── */}
                    <div className="flex flex-col flex-1 px-5 pt-4 pb-0">

                      {/* Meta row */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                          <ClockIcon /> <span>{pkg.duration}</span>
                        </div>
                        <span className="w-px h-3 bg-gray-200" />
                        <div className="text-gray-400 text-xs">{(pkg.reviews || 0).toLocaleString()} reviews</div>
                        <span className="w-px h-3 bg-gray-200" />
                        <span className={`${pkg.badgeColor} text-white text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wide`}>
                          {pkg.badge}
                        </span>
                      </div>

                      {/* Includes chips */}
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {(pkg.includes || []).map((inc) => (
                          <span key={inc}
                            style={{ fontSize: '10px', fontWeight: 600, color: '#351823', background: 'rgba(53,24,35,0.06)', border: '1px solid rgba(53,24,35,0.1)', borderRadius: '999px', padding: '2px 10px' }}>
                            {inc}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* ── Price + CTA strip ── */}
                    <div className="flex items-center justify-between px-5 py-4 mt-auto"
                      style={{ borderTop: '1px solid #f1f1f1', background: 'linear-gradient(135deg, rgba(53,24,35,0.03) 0%, rgba(255,255,255,0) 100%)' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: '#aaa', textDecoration: 'line-through' }}>₹{pkg.originalPrice.toLocaleString('en-IN')}</div>
                        <div style={{ fontSize: '22px', fontWeight: 900, color: '#1a1a1a', lineHeight: 1 }}>
                          ₹{pkg.price.toLocaleString('en-IN')}
                        </div>
                        <div style={{ fontSize: '10px', color: '#aaa', marginTop: '2px' }}>per person</div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/packages/${pkg.id}`) }}
                        className="flex items-center gap-2 font-black text-xs text-white hover:-translate-y-0.5 transition-all"
                        style={{ background: '#351823', padding: '11px 20px', borderRadius: '14px', boxShadow: '0 6px 20px rgba(53,24,35,0.3)', letterSpacing: '0.03em' }}
                      >
                        View Details <ArrowIcon />
                      </button>
                    </div>

                  </div>
                )})}
              </div>

              {/* Load more */}
              {visible < filtered.length && (
                <div className="text-center mt-10">
                  <button
                    onClick={() => setVisible((v) => v + 3)}
                    className="px-8 py-3 rounded-full border border-gray-300 text-sm font-semibold text-gray-700 hover:border-gray-500 hover:text-gray-900 transition-all"
                  >
                    Load More Packages →
                  </button>
                </div>
              )}
                </>
              )}
            </div>{/* end right column */}
          </div>{/* end flex row */}
        </div>
      </section>

      {/* ── CUSTOM PACKAGE CTA ── */}
      <section className="relative py-24 px-6 text-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1600&q=80"
          alt="Custom package"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative z-10 max-w-xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Can't find what you're looking for?
          </h2>
          <p className="text-white/60 text-sm leading-relaxed mb-8">
            Our travel experts craft fully custom itineraries around your exact dates, budget, and travel style.
          </p>
          <a
            href={waUrl({ type: 'expert' })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 shadow-xl"
          >
            Request a Custom Package →
          </a>
        </div>
      </section>

    </div>
  )
}
