import { useNavigate } from 'react-router-dom'

const TYPE_BADGE = {
  honeymoon: { bg: 'bg-pink-500', label: 'Honeymoon' },
  tour:      { bg: 'bg-amber-500', label: 'Heritage' },
  flight:    { bg: 'bg-blue-500',  label: 'Flight' },
  hotel:     { bg: 'bg-purple-500', label: 'Premium' },
  car_rental:{ bg: 'bg-green-500', label: 'Car Rental' },
}

export default function PackageCard({ pkg }) {
  const navigate = useNavigate()
  const badge = TYPE_BADGE[pkg.type] || { bg: 'bg-[#351823]', label: pkg.type?.replace('_', ' ') || 'Package' }
  const nights = pkg.duration ? pkg.duration - 1 : null

  return (
    <div
      onClick={() => navigate(`/packages/${pkg._id}`)}
      className="group relative rounded-2xl overflow-hidden cursor-pointer bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
    >
      {/* ── Image block ── */}
      <div className="relative h-52 overflow-hidden flex-shrink-0">
        {pkg.images?.[0] ? (
          <img
            src={pkg.images[0]}
            alt={pkg.title}
            className="img-cover group-hover:scale-105 transition-transform duration-600"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#351823] to-[#5a2a38] flex items-center justify-center">
            <span className="text-5xl">🌍</span>
          </div>
        )}

        {/* dark gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* type badge — top left */}
        <span className={`absolute top-3 left-3 ${badge.bg} text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide`}>
          {badge.label}
        </span>

        {/* duration pill — top right */}
        {pkg.duration && (
          <span className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            {pkg.duration}D{nights ? `/${nights}N` : ''}
          </span>
        )}

        {/* unavailable overlay */}
        {!pkg.isAvailable && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">Unavailable</span>
          </div>
        )}

        {/* destination pinned bottom-left */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white/90 text-xs font-medium">
          <span>📍</span>
          <span>{pkg.destination}</span>
        </div>
      </div>

      {/* ── Content block ── */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2 mb-3">
          {pkg.title}
        </h3>

        {/* inclusions row */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mb-4">
          {['Hotel', 'Meals', 'Transfers', 'Guide'].map((f) => (
            <span key={f} className="flex items-center gap-1 text-[10px] text-gray-500">
              <span className="w-3.5 h-3.5 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-bold text-[8px]">✓</span>
              {f}
            </span>
          ))}
        </div>

        {/* price + CTA */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest block">From</span>
            <span className="text-gray-900 font-black text-xl leading-tight">
              ₹{pkg.price?.toLocaleString('en-IN')}
            </span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/packages/${pkg._id}`) }}
            className="px-4 py-2 rounded-xl bg-[#351823] text-white text-xs font-bold hover:bg-[#2a1219] transition-all hover:-translate-y-0.5"
          >
            View Details →
          </button>
        </div>
      </div>
    </div>
  )
}
