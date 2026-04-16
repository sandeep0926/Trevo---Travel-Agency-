import React, { useEffect, useState } from 'react'
import api from '../../lib/api.js'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const load = (p = page, q = search) => {
    const params = new URLSearchParams({ page: p, limit: 20 })
    if (q) params.set('search', q)
    api.get(`/api/admin/users?${params}`)
      .then(({ data }) => { setUsers(data.users || data); setTotal(data.total || 0) })
      .catch(() => {})
  }

  useEffect(() => { load() }, [page])

  const handleSearch = (e) => { e.preventDefault(); setPage(1); load(1, search) }

  const toggle = async (user) => {
    const action = user.isActive ? 'deactivate' : 'reactivate'
    try { await api.put(`/api/admin/users/${user._id}/${action}`); load() } catch (err) { alert(err.response?.data?.message || 'Failed.') }
  }

  const totalPages = Math.ceil(total / 20)

  const initials = (name) => name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Users</h1>
          <p className="text-gray-400 text-sm mt-0.5">{total} registered users</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#351823]/20 focus:border-[#351823] w-64 bg-white" />
          </div>
          <button type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-colors">
            Search
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-6 py-3.5 text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#351823] text-white flex items-center justify-center font-black text-xs flex-shrink-0">
                        {initials(u.displayName)}
                      </div>
                      <span className="font-semibold text-gray-900 text-sm">{u.displayName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.role === 'admin' ? 'bg-[#351823] text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      u.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-green-400' : 'bg-red-400'}`} />
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => toggle(u)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                        u.isActive
                          ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                          : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                      }`}>
                      {u.isActive ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">No users found.</td></tr>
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
