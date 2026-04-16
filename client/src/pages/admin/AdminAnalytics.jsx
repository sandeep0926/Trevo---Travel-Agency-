import React, { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import api from '../../lib/api.js'

const COLORS = ['#351823', '#5c2d3a', '#8b4a5a', '#b87080', '#d4a0a8', '#e8c8cc']
const today = new Date().toISOString().slice(0, 10)
const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)

export default function AdminAnalytics() {
  const [startDate, setStartDate] = useState(monthAgo)
  const [endDate, setEndDate] = useState(today)
  const [revenue, setRevenue] = useState([])
  const [bookingStats, setBookingStats] = useState([])
  const [topPackages, setTopPackages] = useState([])

  const load = async () => {
    const params = `startDate=${startDate}&endDate=${endDate}`
    try {
      const [r, b, t] = await Promise.all([
        api.get(`/api/admin/analytics/revenue?${params}`),
        api.get(`/api/admin/analytics/bookings?${params}`),
        api.get(`/api/admin/analytics/top-packages?${params}`),
      ])
      setRevenue(r.data); setBookingStats(b.data); setTopPackages(t.data)
    } catch {}
  }

  useEffect(() => { load() }, [])

  const handleExport = async () => {
    const params = `startDate=${startDate}&endDate=${endDate}`
    const { data } = await api.get(`/api/admin/analytics/export-csv?${params}`)
    const blob = new Blob([data], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'revenue.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const totalRevenue = revenue.reduce((sum, r) => sum + (r.revenue || 0), 0)
  const totalBookings = bookingStats.reduce((sum, b) => sum + (b.count || 0), 0)
  const confirmed = bookingStats.find((b) => b.status === 'confirmed')?.count ?? 0

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900">Analytics</h1>
        <p className="text-gray-400 text-sm mt-0.5">Performance overview for your selected period</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">From</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#351823]/20 focus:border-[#351823]" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">To</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#351823]/20 focus:border-[#351823]" />
        </div>
        <button onClick={load} className="px-5 py-2 rounded-xl bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-colors">Apply</button>
        <button onClick={handleExport} className="px-5 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Export CSV</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: `Rs.${totalRevenue.toLocaleString('en-IN')}` },
          { label: 'Total Bookings', value: totalBookings },
          { label: 'Confirmed', value: confirmed },
          { label: 'Top Packages', value: topPackages.length },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="text-2xl font-black text-[#351823] mb-1">{k.value}</div>
            <div className="text-xs font-semibold text-gray-500">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="text-sm font-bold text-gray-900 mb-5">Revenue by Package Type</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenue} barSize={32}>
              <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', fontSize: '12px' }} formatter={(v) => [`Rs.${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#351823" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="text-sm font-bold text-gray-900 mb-5">Bookings by Status</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={bookingStats} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                {bookingStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', fontSize: '12px' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="text-sm font-bold text-gray-900">Top Packages by Bookings</div>
          <span className="text-xs text-gray-400">{topPackages.length} packages</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['#', 'Package', 'Type', 'Destination', 'Bookings'].map((h) => (
                  <th key={h} className="text-left px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topPackages.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-16 text-gray-400 text-sm">No data for this period.</td></tr>
              ) : topPackages.map((item, i) => (
                <tr key={item.package._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-black text-gray-300">{String(i + 1).padStart(2, '0')}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{item.package.title}</td>
                  <td className="px-6 py-4"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#351823]/10 text-[#351823]">{item.package.type}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.package.destination}</td>
                  <td className="px-6 py-4 text-sm font-black text-[#351823]">{item.bookingCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
