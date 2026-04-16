import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api.js'
import useAuthStore from '../store/useAuthStore.js'
import ReviewForm from '../components/ReviewForm.jsx'
import { waUrl } from '../lib/whatsapp.js'

const STATIC_ITINERARY = [
  { day: 1, title: 'Arrival & Welcome', tag: 'Transfer', tagColor: 'bg-blue-100 text-blue-600', location: 'Airport to Resort', desc: 'Arrive at the airport. Private speedboat transfer to your overwater villa. Welcome cocktail reception and a guided sunset cruise.' },
  { day: 2, title: 'Coral Reef Snorkeling', tag: 'Activity', tagColor: 'bg-green-100 text-green-600', location: 'House Reef', desc: 'Explore vibrant coral gardens with your personal guide. Spot tropical fish, sea turtles, and rays.' },
  { day: 3, title: 'Island Hopping', tag: 'Excursion', tagColor: 'bg-purple-100 text-purple-600', location: '3 Private Islands', desc: 'Visit three stunning private islands, enjoy a beach picnic, and explore local culture.' },
  { day: 4, title: 'Spa & Leisure Day', tag: 'Wellness', tagColor: 'bg-pink-100 text-pink-600', location: 'Resort Spa', desc: 'Indulge in a couples spa treatment, relax by the infinity pool, and enjoy a sunset dinner on the deck.' },
  { day: 5, title: 'Scuba Diving', tag: 'Adventure', tagColor: 'bg-orange-100 text-orange-600', location: 'Canyon & Wreck Site', desc: 'Certified dive instructors guide you through dramatic underwater canyons and a historic shipwreck.' },
  { day: 6, title: 'Cultural Experience', tag: 'Culture', tagColor: 'bg-amber-100 text-amber-600', location: 'Local Village', desc: 'Visit a local fishing village, learn traditional crafts, and enjoy an authentic Maldivian dinner.' },
  { day: 7, title: 'Departure Day', tag: 'Transfer', tagColor: 'bg-blue-100 text-blue-600', location: 'Resort to Airport', desc: 'Enjoy a final breakfast over the ocean. Speedboat transfer to the airport for your departure.' },
]

const INCLUDED = [
  'Return flights from Mumbai',
  '7 nights overwater villa',
  'All meals (full board)',
  'Private speedboat transfers',
  'Daily guided snorkeling',
  "One couples spa treatment",
  '24/7 Trevos concierge',
  'Travel insurance included',
]

const NOT_INCLUDED = [
  'Visa fees (if applicable)',
  'Personal shopping & tips',
  'Optional excursion upgrades',
  'Alcoholic beverages',
]

const FEATURES = ['Overwater Villa', 'Full Board', 'Free WiFi', 'Flights Included', 'Insurance', '5-Star Resort']

const STATIC_REVIEWS = [
  { name: 'Emma & Daniel', initials: 'ED', location: 'Mumbai, India · March 2025', text: 'Absolutely flawless trip. The villa exceeded every expectation, and every activity was perfectly organised. Trevos is in a league of its own.', rating: 5 },
  { name: 'Olivia S.', initials: 'OS', location: 'Bangalore, India · January 2025', text: 'The most seamless travel experience of my life. They even remembered my dietary restrictions from the enquiry call. Truly impressive.', rating: 5 },
  { name: 'Raj & Meera K.', initials: 'RM', location: 'Delhi, India · Dec 2024', text: 'Best honeymoon we could have imagined. Every sunset looked like a painting. Already planning our anniversary trip with Trevos.', rating: 5 },
]

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=80',
  'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
  'https://images.unsplash.com/photo-1540202404-a2f29564651e?w=800&q=80',
]

const MOCK_PACKAGES = {
  default: {
    _id: 'mock', title: 'Maldives Overwater Escape', destination: 'North Male Atoll, Maldives',
    duration: 7, price: 207499, type: 'honeymoon', isAvailable: true,
    averageRating: 4.9, reviewCount: 847,
    description: 'Escape to an unspoiled paradise of turquoise lagoons, powder-white beaches, and extraordinary marine life. This package is our most beloved offering — a 7-day all-inclusive retreat in a private overwater villa suspended above the Indian Ocean.',
    images: FALLBACK_IMAGES,
  },
  '1': { _id: '1', title: 'Maldives Overwater Escape', destination: 'North Male Atoll, Maldives', duration: 7, price: 207499, type: 'honeymoon', isAvailable: true, averageRating: 4.9, reviewCount: 847, description: 'Escape to an unspoiled paradise of turquoise lagoons, powder-white beaches, and extraordinary marine life.', images: FALLBACK_IMAGES },
  '2': { _id: '2', title: 'Bali Spiritual Retreat', destination: 'Ubud & Seminyak, Bali', duration: 6, price: 89499, type: 'leisure', isAvailable: true, averageRating: 4.8, reviewCount: 612, description: 'Immerse yourself in the spiritual heart of Bali — ancient temples, terraced rice fields, and world-class wellness retreats.', images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80','https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?w=800&q=80','https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&q=80','https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800&q=80','https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80'] },
  '3': { _id: '3', title: 'Swiss Alps Adventure', destination: 'Interlaken & Zermatt, Switzerland', duration: 9, price: 345999, type: 'adventure', isAvailable: true, averageRating: 4.9, reviewCount: 389, description: 'Conquer the majestic Swiss Alps — ski world-class slopes, hike dramatic ridgelines, and ride the legendary Glacier Express.', images: ['https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1200&q=80','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80','https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80','https://images.unsplash.com/photo-1491555103944-7c647fd857e6?w=800&q=80','https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80'] },
  '4': { _id: '4', title: 'Kerala Backwaters Bliss', destination: 'Alleppey & Munnar, Kerala', duration: 5, price: 42999, type: 'leisure', isAvailable: true, averageRating: 4.6, reviewCount: 694, description: 'Drift through the serene backwaters of Kerala on a traditional houseboat, surrounded by coconut palms and paddy fields.', images: ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80','https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80','https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80','https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80','https://images.unsplash.com/photo-1540202404-a2f29564651e?w=800&q=80'] },
  '5': { _id: '5', title: 'Dubai Gold & Glamour', destination: 'Downtown & Palm Jumeirah, Dubai', duration: 5, price: 112499, type: 'hotel', isAvailable: true, averageRating: 4.7, reviewCount: 815, description: "Experience the dazzling city of Dubai — from the world's tallest tower to golden desert dunes and luxury shopping.", images: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80','https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80','https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=80','https://images.unsplash.com/photo-1526495124232-a04e1849168c?w=800&q=80','https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80'] },
  '6': { _id: '6', title: 'Amazon Jungle Expedition', destination: 'Manaus, Brazil', duration: 7, price: 174999, type: 'tour', isAvailable: true, averageRating: 4.6, reviewCount: 187, description: "Venture deep into the Amazon rainforest — the world's greatest biodiversity hotspot — on an unforgettable eco-expedition.", images: ['https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80','https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80','https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80','https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80','https://images.unsplash.com/photo-1540202404-a2f29564651e?w=800&q=80'] },
  '7': { _id: '7', title: 'Santorini Honeymoon', destination: 'Oia & Fira, Greece', duration: 6, price: 187499, type: 'honeymoon', isAvailable: true, averageRating: 4.9, reviewCount: 523, description: 'Perched on volcanic cliffs above the Aegean Sea, Santorini is the ultimate romantic escape — iconic sunsets, cave suites, and fine wine.', images: ['https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&q=80','https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800&q=80','https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&q=80','https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800&q=80','https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80'] },
  '8': { _id: '8', title: 'Rajasthan Royal Tour', destination: 'Jaipur, Jodhpur & Udaipur', duration: 8, price: 65499, type: 'tour', isAvailable: true, averageRating: 4.7, reviewCount: 441, description: 'Journey through the royal heartland of India — magnificent forts, opulent palaces, and the golden sands of the Thar Desert.', images: ['https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80','https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80','https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80','https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80','https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80'] },
  '9': { _id: '9', title: 'Kyoto Family Explorer', destination: 'Kyoto & Osaka, Japan', duration: 10, price: 289999, type: 'tour', isAvailable: true, averageRating: 4.8, reviewCount: 298, description: 'Discover ancient Japan with your family — from cherry blossom temples in Kyoto to the neon-lit streets of Osaka.', images: ['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&q=80','https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80','https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80','https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=800&q=80','https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80'] },
}

export default function PackageDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [pkg, setPkg] = useState(null)
  const [reviews, setReviews] = useState([])
  const [inWishlist, setInWishlist] = useState(false)
  const [booking, setBooking] = useState(null)
  const [activeDay, setActiveDay] = useState(null)
  const [travelers, setTravelers] = useState(2)
  const [depDate, setDepDate] = useState('')
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
    api.get(`/api/packages/${id}`)
      .then(({ data }) => setPkg(data))
      .catch(() => {
        const mock = MOCK_PACKAGES[id] || MOCK_PACKAGES.default
        setPkg(mock)
      })
    api.get(`/api/packages/${id}/reviews`).then(({ data }) => setReviews(data.reviews || data)).catch(() => {})
    if (user) {
      api.get('/api/wishlist').then(({ data }) => {
        const list = data.packages || data
        setInWishlist(list.some((p) => (p._id || p) === id))
      }).catch(() => {})
      api.get('/api/users/me/bookings').then(({ data }) => {
        const confirmed = (data.bookings || data).find(
          (b) => (b.package?._id || b.package) === id && b.status === 'confirmed'
        )
        setBooking(confirmed || null)
      }).catch(() => {})
    }
  }, [id, user])

  const handleBook = async () => {
    if (!user) { navigate('/login'); return }
    try {
      const { data } = await api.post('/api/bookings', {
        packageId: id,
        travelDate: depDate || new Date(Date.now() + 7 * 86400000).toISOString(),
        travellers: travelers,
      })
      window.open(data.whatsappLink, '_blank')
    } catch (err) {
      alert(err.response?.data?.message || 'Could not create booking.')
    }
  }

  const toggleWishlist = async () => {
    try {
      if (inWishlist) { await api.delete(`/api/wishlist/${id}`); setInWishlist(false) }
      else { await api.post(`/api/wishlist/${id}`); setInWishlist(true) }
    } catch {}
  }

  if (!pkg) return (
    <div className="min-h-screen bg-[#0a0608] flex items-center justify-center">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-[#351823] border-t-amber-400 rounded-full animate-spin mx-auto mb-5" />
        <p className="text-white/40 text-sm tracking-widest uppercase">Loading experience...</p>
      </div>
    </div>
  )

  const images = pkg.images?.length >= 5 ? pkg.images : FALLBACK_IMAGES
  const price = pkg.price || 207499
  const taxes = Math.round(price * 0.14)
  const discount = Math.round(price * 0.08)
  const total = (price * travelers) + taxes - discount
  const rating = pkg.averageRating?.toFixed(1) || '4.9'
  const reviewCount = pkg.reviewCount || reviews.length || 847
  const displayReviews = reviews.length > 0 ? reviews : null

  return (
    <div className="bg-white min-h-screen font-sans">

      {/* ═══════════════════════════════════════════════════════════════
           HERO GALLERY — full-bleed cinematic
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative w-full" style={{ height: '60vh', minHeight: '420px' }}>

        {/* Main hero image */}
        <img
          src={images[activeImg] || images[0]}
          alt={pkg.title}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Deep gradient overlay bottom-up */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 45%, transparent 100%)' }} />

        {/* Available badge */}
        {pkg.isAvailable && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"/></svg>
            Available Now
          </div>
        )}

        {/* Breadcrumb — top-left frosted */}
        <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/30 backdrop-blur-md text-white/80 text-xs font-medium px-4 py-2 rounded-full border border-white/10">
          <button onClick={() => navigate('/packages')} className="hover:text-white transition-colors">Packages</button>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 text-white/40"><path d="M9 18l6-6-6-6"/></svg>
          <span className="text-white truncate max-w-[180px]">{pkg.title}</span>
        </div>

        {/* Wishlist + Book Now — top-right frosted */}
        <div className="absolute top-6 right-6 flex items-center gap-3">
          <button
            onClick={toggleWishlist}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md border transition-all ${inWishlist ? 'bg-red-500/80 border-red-400/50 text-white' : 'bg-black/30 border-white/20 text-white hover:bg-black/50'}`}
          >
            <svg viewBox="0 0 24 24" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            {inWishlist ? 'Saved' : 'Save'}
          </button>
          <button
            onClick={handleBook}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-all shadow-lg shadow-black/30 backdrop-blur-md border border-white/10"
          >
            Book Now
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </div>

        {/* Title + destination + rating — bottom-left overlay */}
        <div className="absolute bottom-24 left-6 right-6 md:right-auto md:max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-[#351823] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Bestseller</span>
            <span className="bg-white/15 backdrop-blur-sm text-white text-[10px] font-semibold px-3 py-1 rounded-full border border-white/20">{pkg.type?.replace('_', ' ') || 'Package'}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-2" style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}>
            {pkg.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-amber-400"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {pkg.destination}
            </span>
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-amber-400"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              {pkg.duration} Days
            </span>
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className="w-4 h-4 text-amber-400"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              <span className="font-bold text-white">{rating}</span>
              <span className="text-white/50">({reviewCount.toLocaleString()} reviews)</span>
            </span>
          </div>
        </div>

        {/* Thumbnail strip — bottom of hero */}
        <div className="absolute bottom-0 left-0 right-0 px-6 pb-0">
          <div className="flex gap-2 overflow-x-auto pb-0 scrollbar-hide">
            {images.slice(0, 5).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`flex-shrink-0 w-20 h-14 rounded-t-xl overflow-hidden border-2 transition-all ${activeImg === i ? 'border-amber-400 scale-105 shadow-lg shadow-amber-400/30' : 'border-transparent opacity-70 hover:opacity-100'}`}
              >
                <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
           MAIN CONTENT — two-column layout
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-12">

          {/* ─── LEFT COLUMN ─────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Quick stats bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
              {[
                { label: 'Duration', value: `${pkg.duration} Days`, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
                { label: 'Travelers', value: '2–8 Guests', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
                { label: 'Rating', value: `${rating} / 5.0`, icon: <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className="w-5 h-5 text-amber-400"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> },
                { label: 'Type', value: pkg.type?.replace('_', ' ') || 'Package', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg> },
              ].map((stat) => (
                <div key={stat.label} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3 shadow-sm hover:shadow-md hover:border-[#351823]/20 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-[#351823]/8 flex items-center justify-center text-[#351823] flex-shrink-0">
                    {stat.icon}
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</div>
                    <div className="font-bold text-gray-900 text-sm capitalize">{stat.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Overview */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-gray-900 mb-1" style={{ fontFamily: 'Georgia, serif' }}>Overview</h2>
              <div className="w-12 h-1 bg-[#351823] rounded-full mb-5" />
              <p className="text-gray-500 leading-relaxed mb-4">
                {pkg.description || 'Escape to an unspoiled paradise of turquoise lagoons, powder-white beaches, and extraordinary marine life. This package is our most beloved offering — a 7-day all-inclusive retreat in a private overwater villa suspended above the Indian Ocean.'}
              </p>
              <p className="text-gray-400 leading-relaxed text-sm">
                Each villa features a private infinity pool, glass floor panels with ocean views below, direct ocean access, and a dedicated butler. Evenings are spent on your deck watching bioluminescent plankton light up the water.
              </p>
            </div>

            {/* Feature chips */}
            <div className="flex flex-wrap gap-2 mb-12">
              {FEATURES.map((f) => (
                <span key={f} className="flex items-center gap-1.5 bg-[#351823]/8 text-[#351823] text-xs font-semibold px-4 py-2 rounded-full border border-[#351823]/15 hover:bg-[#351823]/15 transition-colors">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"/></svg>
                  {f}
                </span>
              ))}
            </div>

            {/* Day-by-Day Itinerary */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-gray-900 mb-1" style={{ fontFamily: 'Georgia, serif' }}>Day-by-Day Itinerary</h2>
              <div className="w-12 h-1 bg-[#351823] rounded-full mb-6" />
              <div className="space-y-3">
                {STATIC_ITINERARY.map((d) => (
                  <div
                    key={d.day}
                    className={`rounded-2xl border overflow-hidden transition-all duration-300 ${activeDay === d.day ? 'border-[#351823] shadow-lg shadow-[#351823]/10' : 'border-gray-100 hover:border-gray-200'}`}
                  >
                    <div
                      className={`flex items-center gap-4 px-5 py-4 cursor-pointer transition-colors ${activeDay === d.day ? 'bg-[#351823]/5' : 'bg-white hover:bg-gray-50/80'}`}
                      onClick={() => setActiveDay(activeDay === d.day ? null : d.day)}
                    >
                      {/* Day circle */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 transition-all ${activeDay === d.day ? 'bg-[#351823] text-white shadow-md shadow-[#351823]/30' : 'bg-gray-100 text-gray-500'}`}>
                        {d.day}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-gray-900">{d.title}</span>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${d.tagColor}`}>{d.tag}</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-xs mt-0.5">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                          {d.location}
                        </div>
                      </div>
                      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all ${activeDay === d.day ? 'bg-[#351823] text-white rotate-90' : 'bg-gray-100 text-gray-400'}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M9 18l6-6-6-6"/></svg>
                      </div>
                    </div>
                    {activeDay === d.day && (
                      <div className="bg-[#351823] px-6 py-5">
                        <p className="text-white/85 leading-relaxed text-sm">{d.desc}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Included / Not Included */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
              {/* Included */}
              <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-200">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <span className="font-black text-gray-900">What&apos;s Included</span>
                </div>
                <ul className="space-y-3">
                  {INCLUDED.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Not Included */}
              <div className="bg-red-50 border border-red-100 rounded-3xl p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shadow-md shadow-red-200">
                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </div>
                  <span className="font-black text-red-700">Not Included</span>
                </div>
                <ul className="space-y-3">
                  {NOT_INCLUDED.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-red-500">
                      <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Reviews */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-gray-900 mb-1" style={{ fontFamily: 'Georgia, serif' }}>Traveler Reviews</h2>
              <div className="w-12 h-1 bg-[#351823] rounded-full mb-6" />

              {/* Rating summary */}
              <div className="flex items-center gap-6 bg-gradient-to-r from-[#351823]/5 to-transparent rounded-2xl p-5 mb-7 border border-[#351823]/10">
                <div className="text-center">
                  <div className="text-5xl font-black text-[#351823]">{rating}</div>
                  <div className="flex items-center justify-center gap-0.5 my-1">
                    {[1,2,3,4,5].map((s) => (
                      <svg key={s} viewBox="0 0 24 24" fill={s <= Math.round(parseFloat(rating)) ? '#fbbf24' : 'none'} stroke="#fbbf24" strokeWidth="1.5" className="w-4 h-4"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    ))}
                  </div>
                  <div className="text-xs text-gray-400">{reviewCount.toLocaleString()} reviews</div>
                </div>
                <div className="flex-1">
                  {[5,4,3,2,1].map((star) => (
                    <div key={star} className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-400 w-2">{star}</span>
                      <svg viewBox="0 0 24 24" fill="#fbbf24" stroke="none" className="w-3 h-3"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full" style={{ width: star === 5 ? '82%' : star === 4 ? '12%' : '4%' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {booking && (
                <div className="mb-7">
                  <ReviewForm
                    packageId={id}
                    bookingId={booking._id}
                    onSubmitted={(r) => setReviews((prev) => [r, ...prev.filter((x) => x._id !== r._id)])}
                  />
                </div>
              )}

              <div className="space-y-4">
                {(displayReviews ? displayReviews : STATIC_REVIEWS).map((r, idx) => {
                  const isApi = displayReviews !== null
                  const name = isApi ? (r.user?.displayName ?? 'Anonymous') : r.name
                  const initials = isApi ? (r.user?.displayName?.charAt(0) ?? 'A') : r.initials
                  const location = isApi ? 'India' : r.location
                  const text = isApi ? r.comment : r.text
                  const stars = r.rating
                  return (
                    <div key={isApi ? r._id : r.name} className="bg-white border border-gray-100 rounded-3xl p-6 hover:border-[#351823]/20 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#351823] to-[#5a2d3a] text-white flex items-center justify-center font-black text-sm shadow-md">
                            {initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-gray-900 text-sm">{name}</span>
                              <span className="flex items-center gap-1 bg-blue-50 text-blue-600 text-[9px] font-black px-2 py-0.5 rounded-full border border-blue-100">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                VERIFIED
                              </span>
                            </div>
                            <div className="text-gray-400 text-xs mt-0.5">{location}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[1,2,3,4,5].map((s) => (
                            <svg key={s} viewBox="0 0 24 24" fill={s <= stars ? '#fbbf24' : 'none'} stroke="#fbbf24" strokeWidth="1.5" className="w-3.5 h-3.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed italic">&ldquo;{text}&rdquo;</p>
                    </div>
                  )
                })}
              </div>
            </div>

          </div> {/* end LEFT COLUMN */}

          {/* ─── RIGHT STICKY COLUMN ──────────────────────────────── */}
          <div className="lg:w-[380px] flex-shrink-0">
            <div className="sticky top-28 space-y-4">

              {/* ── BOOKING CARD ── */}
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-gray-100">

                {/* Maroon header */}
                <div className="bg-[#351823] px-7 pt-7 pb-10 relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5 blur-2xl pointer-events-none" />
                  {/* White curve at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-white rounded-t-[2rem]" />
                  <div className="relative">
                    <div className="text-white/50 text-[10px] uppercase tracking-[0.25em] font-bold mb-2">Starting From</div>
                    <div className="flex items-end gap-2 mb-3">
                      <span className="text-white font-black text-5xl leading-none">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-white/50 text-sm mb-1.5">/ person</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="flex items-center gap-1.5 bg-white/10 text-emerald-300 text-[10px] font-semibold px-3 py-1.5 rounded-full border border-white/10">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="20 6 9 17 4 12"/></svg>
                        Free cancellation · 30 days
                      </span>
                      <span className="bg-amber-400/20 text-amber-300 text-[10px] font-black px-3 py-1.5 rounded-full border border-amber-400/20">
                        8% OFF
                      </span>
                    </div>
                  </div>
                </div>

                {/* White body */}
                <div className="bg-white px-7 pb-7">
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Departure</label>
                      <input
                        type="date"
                        value={depDate}
                        onChange={(e) => setDepDate(e.target.value)}
                        className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#351823] focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Travelers</label>
                      <select
                        value={travelers}
                        onChange={(e) => setTravelers(Number(e.target.value))}
                        className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#351823] focus:bg-white transition-all appearance-none cursor-pointer"
                      >
                        {[1,2,3,4,5,6,7,8].map((n) => (
                          <option key={n} value={n}>{n} Person{n > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Price breakdown */}
                  <div className="bg-gray-50 rounded-2xl p-4 mb-5 space-y-2.5">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>₹{price.toLocaleString('en-IN')} × {travelers} person{travelers > 1 ? 's' : ''}</span>
                      <span className="font-semibold text-gray-700">₹{(price * travelers).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Taxes &amp; GST (14%)</span>
                      <span className="font-semibold text-gray-700">₹{taxes.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                      <span>Early Bird Discount</span>
                      <span>−₹{discount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2.5 flex justify-between items-center">
                      <span className="font-black text-gray-900 text-sm">Total</span>
                      <span className="font-black text-gray-900 text-xl">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleBook}
                    className="w-full py-4 rounded-2xl text-sm font-black text-white bg-[#351823] hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 shadow-xl shadow-[#351823]/30 mb-3 flex items-center justify-center gap-2"
                  >
                    Book This Package
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </button>
                  <a
                    href={waUrl({ type: 'package', name: pkg?.title, price: pkg ? `₹${Number(pkg.price).toLocaleString('en-IN')}` : '' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-2xl text-sm font-semibold text-[#351823] border-2 border-[#351823]/20 hover:border-[#351823] hover:bg-[#351823]/5 transition-all flex items-center justify-center gap-2"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    Talk to an Expert
                  </a>
                  <div className="flex items-center justify-center gap-1.5 mt-4 text-gray-400 text-[10px]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    Secure checkout · SSL encrypted · Trevos-verified
                  </div>
                </div>
              </div>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    label: 'Safe Booking', sub: '100% secure',
                    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-[#351823]"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  },
                  {
                    label: 'Best Price', sub: 'Price match',
                    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-[#351823]"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 6v2m0 8v2"/></svg>
                  },
                  {
                    label: '24/7 Support', sub: 'Always here',
                    svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-[#351823]"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
                  },
                ].map((b) => (
                  <div key={b.label} className="bg-white border border-gray-100 rounded-2xl p-3.5 text-center hover:border-[#351823]/20 hover:shadow-sm transition-all">
                    <div className="flex justify-center mb-2">{b.svg}</div>
                    <div className="text-[10px] font-black text-gray-700">{b.label}</div>
                    <div className="text-[9px] text-gray-400 mt-0.5">{b.sub}</div>
                  </div>
                ))}
              </div>

              {/* Similar packages */}
              <div
                className="bg-[#351823] rounded-2xl p-5 flex items-center justify-between cursor-pointer hover:bg-[#2a1219] transition-colors group"
                onClick={() => navigate('/packages')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-white"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">See similar packages</div>
                    <div className="text-white/50 text-xs">Bali · Sri Lanka · Thailand</div>
                  </div>
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-white/50 group-hover:text-white transition-colors flex-shrink-0"><path d="M9 18l6-6-6-6"/></svg>
              </div>

            </div>
          </div> {/* end RIGHT COLUMN */}

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
           BOTTOM CTA — full-bleed image with maroon overlay
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden" style={{ minHeight: '380px' }}>
        <img
          src={images[0]}
          alt="Book your trip"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(53,24,35,0.92) 0%, rgba(53,24,35,0.75) 100%)' }} />
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-20">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/70 text-xs font-semibold px-4 py-2 rounded-full border border-white/15 mb-5">
            <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className="w-3.5 h-3.5 text-amber-400"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            Rated {rating} by {reviewCount.toLocaleString()} travelers
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight" style={{ fontFamily: 'Georgia, serif', textShadow: '0 2px 20px rgba(0,0,0,0.3)' }}>
            Ready to book<br /><span className="text-amber-300">{pkg.title}</span>?
          </h2>
          <p className="text-white/65 text-sm md:text-base mb-10 max-w-lg leading-relaxed">
            Secure your spot today. Free cancellation up to 30 days before departure. No hidden fees, ever.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleBook}
              className="flex items-center gap-2 px-8 py-4 rounded-full text-sm font-black text-[#351823] bg-white hover:bg-amber-50 transition-all hover:-translate-y-0.5 shadow-2xl w-full sm:w-auto justify-center"
            >
              Book Now
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            <a
              href={waUrl({ type: 'package', name: pkg?.title, price: pkg ? `₹${Number(pkg.price).toLocaleString('en-IN')}` : '' })}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-8 py-4 rounded-full text-sm font-bold text-white border-2 border-white/30 hover:border-white hover:bg-white/10 transition-all w-full sm:w-auto justify-center"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              Talk to an Expert
            </a>
          </div>
        </div>
      </section>

    </div>
  )
}
