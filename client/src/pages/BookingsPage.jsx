import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api.js'

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: '⏳', dot: 'bg-amber-400' },
  enquiry_sent: { label: 'Enquiry Sent', color: 'bg-blue-100 text-blue-700', icon: '💬', dot: 'bg-blue-500' },
  confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-700', icon: '✅', dot: 'bg-green-500' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: '❌', dot: 'bg-red-400' },
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/users/me/bookings')
      .then(({ data }) => setBookings(data.bookings || data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="hero-mesh text-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-blue-200 text-sm font-semibold uppercase tracking-widest mb-2">My Account</p>
          <h1 className="text-3xl font-black">My Bookings</h1>
          <p className="text-blue-100 text-sm mt-1">{bookings.length} booking{bookings.length !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {bookings.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🧳</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-500 text-sm mb-6">Start exploring and book your dream trip!</p>
            <button onClick={() => navigate('/search')} className="btn-primary px-8 py-3 rounded-xl text-sm">
              Explore Packages
            </button>
          </div>
        ) : (
          /* Timeline layout */
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-600 via-blue-300 to-transparent hidden sm:block" />

            <div className="space-y-6">
              {bookings.map((b, i) => {
                const s = STATUS_CONFIG[b.status] || STATUS_CONFIG.pending
                return (
                  <div key={b._id} className="relative flex gap-6">
                    {/* Timeline dot */}
                    <div className="hidden sm:flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${s.dot} ring-4 ring-white shadow-md mt-5 flex-shrink-0`} />
                    </div>

                    {/* Card */}
                    <div className="flex-1 bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden border border-gray-100">
                      <div className="flex flex-col sm:flex-row">
                        {/* Package image */}
                        {b.package?.images?.[0] && (
                          <div className="sm:w-40 h-32 sm:h-auto flex-shrink-0">
                            <img src={b.package.images[0]} alt={b.package.title} className="img-cover" />
                          </div>
                        )}

                        <div className="flex-1 p-5">
                          <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                            <div>
                              <h3 className="font-bold text-gray-900">{b.package?.title ?? 'Package'}</h3>
                              <p className="text-xs text-gray-400 mt-0.5">Ref: {b.referenceNumber}</p>
                            </div>
                            <span className={`badge ${s.color}`}>
                              {s.icon} {s.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                            <span className="flex items-center gap-1.5">📍 {b.package?.destination}</span>
                            <span className="flex items-center gap-1.5">🗓 {new Date(b.travelDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            <span className="flex items-center gap-1.5">👥 {b.travellers} traveller{b.travellers !== 1 ? 's' : ''}</span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {b.whatsappLink && (
                              <a
                                href={b.whatsappLink}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-whatsapp text-xs py-2 px-4 rounded-xl"
                              >
                                💬 Open WhatsApp
                              </a>
                            )}
                            <button
                              onClick={() => navigate(`/packages/${b.package?._id}`)}
                              className="text-xs border border-gray-200 text-gray-600 px-4 py-2 rounded-xl hover:border-blue-400 hover:text-blue-600 transition-colors font-semibold"
                            >
                              View Package
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
