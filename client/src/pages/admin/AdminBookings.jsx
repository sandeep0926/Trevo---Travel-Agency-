import React, { useEffect, useState } from 'react'
import api from '../../lib/api.js'

const STATUSES = ['', 'pending', 'enquiry_sent', 'confirmed', 'cancelled']
const STATUS_CONFIG = {
  pending:      { bg: 'bg-amber-50 text-amber-700 border-amber-200',  dot: 'bg-amber-400',  label: 'Pending' },
  enquiry_sent: { bg: 'bg-blue-50 text-blue-700 border-blue-200',     dot: 'bg-blue-400',   label: 'Enquiry Sent' },
  confirmed:    { bg: 'bg-green-50 text-green-700 border-green-200',  dot: 'bg-green-400',  label: 'Confirmed' },
  cancelled:    { bg: 'bg-red-50 text-red-600 border-red-200',        dot: 'bg-red-400',    label: 'Cancelled' },
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [cancelReason, setCancelReason] = useState({})

  const load = (p = page, status = statusFilter) => {
    const params = new URLSearchParams({ page: p, limit: 15 })
    if (status) params.set('status', status)
    api.get(`/api/admin/bookings?${params}`)
      .then(({ data }) => { setBookings(data.bookings || data); setTotal(data.total || 0) })
      .catch(() => {})
  }

  useEffect(() => { load() }, [page, statusFilter])

  const confirm = async (id) => {
    try { await api.put(`/api/admin/bookings/${id}/confirm`); load() } catch (err) { alert(err.response?.data?.message || 'Failed.') }
  }

  const cancel = async (id) => {
    const reason = cancelReason[id]
    if (!reason?.trim()) return alert('Please enter a cancellation reason.')
    try { await api.put(`/api/admin/bookings/${id}/cancel`, { reason }); load() } catch (err) { alert(err.response?.data?.message || 'Failed.') }
  }

  const totalPages = Math.ceil(total / 15)

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Bookings</h1>
          <p className="text-gray-400 text-sm mt-0.5">{total} total bookings</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#351823]/20 focus:border-[#351823] bg-white"
        >
          {STATUSES.map((st) => <option key={st} value={st}>{st ? st.replace('_', ' ') : 'All Statuses'}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Reference', 'Package', 'User', 'Travel Date', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-6 py-3.5 text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const s = STATUS_CONFIG[b.status] || { bg: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400', label: b.status }
                return (
                  <tr key={b._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-gray-400">{b.referenceNumber}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{b.package?.title ?? '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{b.user?.displayName ?? b.user?.email ?? '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(b.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${s.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        {b.status === 'enquiry_sent' && (
                          <button onClick={() => confirm(b._id)}
                            className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors font-semibold">
                            Confirm
                          </button>
                        )}
                        {['pending', 'enquiry_sent', 'confirmed'].includes(b.status) && (
                          <>
                            <input
                              placeholder="Reason…"
                              value={cancelReason[b._id] || ''}
                              onChange={(e) => setCancelReason((r) => ({ ...r, [b._id]: e.target.value }))}
                              className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs w-28 focus:outline-none focus:ring-1 focus:ring-[#351823]/30"
                            />
                            <button onClick={() => cancel(b._id)}
                              className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors font-semibold">
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {bookings.length === 0 && (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">No bookings found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 mt-5">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)}
              className={`px-3.5 py-2 text-sm rounded-xl border font-semibold transition-colors ${
                p === page ? 'bg-[#351823] text-white border-[#351823]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#351823] hover:text-[#351823]'
              }`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
