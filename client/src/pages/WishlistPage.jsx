import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api.js'

export default function WishlistPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/wishlist')
      .then(({ data }) => setItems(data.packages || data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const remove = async (pkgId) => {
    await api.delete(`/api/wishlist/${pkgId}`)
    setItems((prev) => prev.filter((p) => p._id !== pkgId))
  }

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="hero-mesh text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-blue-200 text-sm font-semibold uppercase tracking-widest mb-2">My Account</p>
          <h1 className="text-3xl font-black">My Wishlist</h1>
          <p className="text-blue-100 text-sm mt-1">{items.length} saved package{items.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {items.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">♡</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-500 text-sm mb-6">Save packages you love and come back to them anytime.</p>
            <button onClick={() => navigate('/search')} className="btn-primary px-8 py-3 rounded-xl text-sm">
              Explore Packages
            </button>
          </div>
        ) : (
          /* Magazine-style masonry-like grid */
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {items.map((pkg, i) => (
              <div
                key={pkg._id}
                className="break-inside-avoid bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 group border border-gray-100"
              >
                {/* Image — varying heights for magazine feel */}
                <div className={`relative overflow-hidden ${i % 3 === 0 ? 'h-56' : i % 3 === 1 ? 'h-40' : 'h-48'}`}>
                  {pkg.images?.[0] ? (
                    <img src={pkg.images[0]} alt={pkg.title} className="img-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                      <span className="text-4xl">🌍</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                  {/* Remove button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); remove(pkg._id) }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-red-500 flex items-center justify-center text-sm hover:bg-red-500 hover:text-white transition-all shadow-md"
                  >
                    ×
                  </button>

                  {!pkg.isAvailable && (
                    <div className="absolute bottom-3 left-3">
                      <span className="badge bg-red-500 text-white">Unavailable</span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <span className="badge bg-blue-50 text-blue-600 mb-2">{pkg.type?.replace('_', ' ')}</span>
                  <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-2">{pkg.title}</h3>
                  <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">📍 {pkg.destination}</p>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block">From</span>
                      <span className="text-blue-600 font-black text-base">${pkg.price?.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => navigate(`/packages/${pkg._id}`)}
                      className="btn-primary text-xs py-2 px-4 rounded-xl"
                    >
                      View →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
