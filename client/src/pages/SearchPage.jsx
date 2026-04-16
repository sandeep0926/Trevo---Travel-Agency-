import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import api from '../lib/api.js'
import { waUrl } from '../lib/whatsapp.js'
import { useReveal } from '../lib/useReveal.js'

const TYPES = ['All', 'Holidays', 'Flights', 'Hotels', 'Car Rentals']
const TYPE_MAP = { All: 'all', Holidays: 'tour', Flights: 'flight', Hotels: 'hotel', 'Car Rentals': 'car_rental' }

const SORT_OPTIONS = ['Recommended', 'Price: Low to High', 'Price: High to Low', 'Top Rated']

// Static fallback packages shown when backend is unavailable
const MOCK_RESULTS = [
  { _id: '1', title: 'Maldives Overwater Escape', destination: 'North Male Atoll, Maldives', duration: 7, price: 207499, type: 'honeymoon', isAvailable: true, averageRating: 4.9, images: ['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80'], includes: ['Overwater Villa', 'Full Board', 'Flights'] },
  { _id: '2', title: 'Bali Spiritual Retreat', destination: 'Ubud & Seminyak, Bali', duration: 6, price: 89499, type: 'tour', isAvailable: true, averageRating: 4.8, images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80'], includes: ['Villa Stay', 'Breakfast', 'Transfers'] },
  { _id: '3', title: 'Swiss Alps Adventure', destination: 'Interlaken & Zermatt, Switzerland', duration: 9, price: 345999, type: 'tour', isAvailable: true, averageRating: 4.9, images: ['https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80'], includes: ['Chalets', 'Half Board', 'Ski Pass'] },
  { _id: '4', title: 'Kerala Backwaters Bliss', destination: 'Alleppey & Munnar, Kerala', duration: 5, price: 42999, type: 'tour', isAvailable: true, averageRating: 4.6, images: ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80'], includes: ['Houseboat', 'All Meals', 'Ayurveda'] },
  { _id: '5', title: 'Dubai Gold & Glamour', destination: 'Downtown & Palm Jumeirah, Dubai', duration: 5, price: 112499, type: 'hotel', isAvailable: true, averageRating: 4.7, images: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80'], includes: ['5-Star Hotel', 'Breakfast', 'Desert Safari'] },
  { _id: '6', title: 'Amazon Jungle Expedition', destination: 'Manaus, Brazil', duration: 7, price: 174999, type: 'tour', isAvailable: true, averageRating: 4.6, images: ['https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80'], includes: ['Eco Lodge', 'Full Board', 'Guide'] },
  { _id: '7', title: 'Santorini Honeymoon', destination: 'Oia & Fira, Greece', duration: 6, price: 187499, type: 'honeymoon', isAvailable: true, averageRating: 4.9, images: ['https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80'], includes: ['Cave Suite', 'Breakfast', 'Wine Tour'] },
  { _id: '8', title: 'Rajasthan Royal Tour', destination: 'Jaipur, Jodhpur & Udaipur', duration: 8, price: 65499, type: 'tour', isAvailable: true, averageRating: 4.7, images: ['https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80'], includes: ['Heritage Hotel', 'All Meals', 'Guide'] },
  { _id: '9', title: 'Kyoto Family Explorer', destination: 'Kyoto & Osaka, Japan', duration: 10, price: 289999, type: 'tour', isAvailable: true, averageRating: 4.8, images: ['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80'], includes: ['Ryokan Stay', 'Breakfast', 'JR Pass'] },
]

const BADGE_MAP = {
  honeymoon: { label: 'Romantic', color: 'bg-pink-500' },
  tour: { label: 'Holiday', color: 'bg-[#351823]' },
  flight: { label: 'Flight', color: 'bg-blue-500' },
  hotel: { label: 'Hotel', color: 'bg-purple-500' },
  car_rental: { label: 'Car Rental', color: 'bg-green-500' },
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [activeType, setActiveType] = useState('All')
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [sort, setSort] = useState('Recommended')
  const [showSort, setShowSort] = useState(false)
  const [wishlist, setWishlist] = useState(new Set())
  const [visible, setVisible] = useState(9)
  useReveal()

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const fetchResults = async (type, q) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (q) params.set('q', q)
      const apiType = TYPE_MAP[type]
      if (apiType && apiType !== 'all') params.set('type', apiType)
      const { data } = await api.get(`/api/packages?${params}`)
      const list = data.packages || data
      setResults(list.length ? list : MOCK_RESULTS)
    } catch {
      setResults(MOCK_RESULTS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResults(activeType, searchParams.get('q') || '')
  }, [activeType, searchParams])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchParams({ q: query })
    fetchResults(activeType, query)
  }

  const sorted = [...results].sort((a, b) => {
    if (sort === 'Price: Low to High') return a.price - b.price
    if (sort === 'Price: High to Low') return b.price - a.price
    if (sort === 'Top Rated') return (b.averageRating || 0) - (a.averageRating || 0)
    return 0
  })

  return (
    <div className="bg-white min-h-screen">

      {/* HERO */}
      <section className="relative bg-[#351823] py-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #351823 0%, transparent 50%), radial-gradient(circle at 80% 20%, #351823 0%, transparent 40%)' }}
        />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white text-xs font-bold px-4 py-1.5 rounded-full mb-5 border border-white/15">
            &#10022; {results.length || MOCK_RESULTS.length} PACKAGES AVAILABLE
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
            Find Your Perfect<br />
            <span className="text-[#351823]">Travel Package</span>
          </h1>
          <p className="text-white/60 text-sm leading-relaxed mb-8">
            Handcrafted itineraries for every travel style, budget, and dream.
          </p>
          <form onSubmit={handleSearch} className="flex items-center bg-white rounded-2xl shadow-2xl overflow-hidden max-w-lg mx-auto">
            <span className="pl-5 text-gray-400 text-lg">&#128269;</span>
            <input
              type="text"
              placeholder="Search destinations, packages..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 px-4 py-4 text-sm text-gray-700 outline-none bg-transparent"
            />
            <button type="submit" className="m-1.5 px-6 py-2.5 rounded-xl bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-colors">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="bg-gray-50 border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => { setActiveType(t); setVisible(9) }}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                  activeType === t
                    ? 'bg-[#351823] text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span>{sorted.length} packages</span>
            <div className="relative">
              <button
                onClick={() => setShowSort(!showSort)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-gray-400 transition-colors text-sm font-medium text-gray-700"
              >
                Sort: {sort} <span className="text-gray-400">&#9660;</span>
              </button>
              {showSort && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 min-w-[200px] overflow-hidden">
                  {SORT_OPTIONS.map((o) => (
                    <button
                      key={o}
                      onClick={() => { setSort(o); setShowSort(false) }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${sort === o ? 'text-[#351823] font-semibold' : 'text-gray-700'}`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS GRID */}
      <section className="bg-gray-50 py-10 px-6">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                  <div className="h-52 bg-gray-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-5xl mb-4">&#128269;</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No packages found</h3>
              <p className="text-gray-400 text-sm">Try different keywords or change the filter.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sorted.slice(0, visible).map((pkg) => {
                  const badge = BADGE_MAP[pkg.type] || { label: 'Package', color: 'bg-gray-500' }
                  const nights = pkg.duration ? pkg.duration - 1 : null
                  const rating = pkg.averageRating?.toFixed(1) || '4.8'
                  return (
                    <div
                      key={pkg._id}
                      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col cursor-pointer"
                      onClick={() => navigate(`/packages/${pkg._id}`)}
                    >
                      {/* Image */}
                      <div className="relative h-52 overflow-hidden flex-shrink-0">
                        {pkg.images?.[0] ? (
                          <img src={pkg.images[0]} alt={pkg.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#351823] to-[#351823] flex items-center justify-center">
                            <span className="text-4xl">&#127758;</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className={`${badge.color} text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wide`}>
                            {badge.label}
                          </span>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleWishlist(pkg._id) }}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-gray-600 hover:text-red-500 transition-colors shadow-sm"
                        >
                          {wishlist.has(pkg._id) ? '♥' : '♡'}
                        </button>
                        {pkg.duration && (
                          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/70 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                            {pkg.duration}D{nights ? `/${nights}N` : ''}
                          </div>
                        )}
                        {!pkg.isAvailable && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">Unavailable</span>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-black text-gray-900 text-base leading-tight">{pkg.title}</h3>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="text-amber-400 text-sm">&#9733;</span>
                            <span className="font-bold text-gray-900 text-sm">{rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-xs mb-4">
                          <span>&#9679;</span> {pkg.destination}
                        </div>

                        {/* Includes */}
                        {pkg.includes?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {pkg.includes.map((inc) => (
                              <span key={inc} className="flex items-center gap-1 text-[11px] text-gray-500 border border-gray-200 rounded-full px-2.5 py-0.5">
                                <span className="text-[#351823] text-[10px]">&#9679;</span> {inc}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Price + CTA */}
                        <div className="flex items-end justify-between mt-auto">
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase tracking-widest">From</div>
                            <div className="text-gray-900 font-black text-xl">
                              &#8377;{pkg.price?.toLocaleString('en-IN')}
                              <span className="text-gray-400 text-xs font-normal"> /person</span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/packages/${pkg._id}`) }}
                            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 shadow-md"
                          >
                            View &#8594;
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {visible < sorted.length && (
                <div className="text-center mt-10">
                  <button
                    onClick={() => setVisible((v) => v + 6)}
                    className="px-8 py-3 rounded-full border border-gray-300 text-sm font-semibold text-gray-700 hover:border-gray-500 hover:text-gray-900 transition-all"
                  >
                    Load More Packages &#8594;
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 px-6 text-center overflow-hidden">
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
            Request a Custom Package &#8594;
          </a>
        </div>
      </section>

    </div>
  )
}
