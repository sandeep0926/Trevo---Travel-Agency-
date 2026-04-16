import React, { useEffect, useState } from 'react'
import api from '../../lib/api.js'

const TYPES = ['flight', 'hotel', 'tour', 'car_rental']
const emptyForm = { title: '', destination: '', type: 'tour', price: '', duration: '', description: '', availabilityCount: '' }

export default function AdminPackages() {
  const [packages, setPackages] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')

  const load = () => api.get('/api/admin/packages').then(({ data }) => setPackages(data.packages || data)).catch(() => {})
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (pkg) => { setEditing(pkg); setForm({ ...pkg }); setShowModal(true) }

  const handleSave = async () => {
    const payload = { ...form, price: Number(form.price), duration: Number(form.duration), availabilityCount: Number(form.availabilityCount) }
    try {
      editing ? await api.put(`/api/admin/packages/${editing._id}`, payload) : await api.post('/api/admin/packages', payload)
      setShowModal(false); load()
    } catch (err) { alert(err.response?.data?.message || 'Save failed.') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this package?')) return
    try { await api.delete(`/api/admin/packages/${id}`); load() } catch (err) { alert(err.response?.data?.message || 'Delete failed.') }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const filtered = packages.filter((p) =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.destination?.toLowerCase().includes(search.toLowerCase())
  )

  const inputCls = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#351823]/20 focus:border-[#351823] transition-colors"

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Packages</h1>
          <p className="text-gray-400 text-sm mt-0.5">{packages.length} total packages</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-colors shadow-sm">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
          Add Package
        </button>
      </div>

      <div className="relative mb-5">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input type="text" placeholder="Search packages or destinations…" value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#351823]/20 focus:border-[#351823] bg-white" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Package', 'Type', 'Price', 'Duration', 'Spots', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-6 py-3.5 text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((pkg) => (
                <tr key={pkg._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {pkg.images?.[0] ? (
                        <img src={pkg.images[0]} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-[#351823]/8 flex items-center justify-center flex-shrink-0">
                          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#351823" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{pkg.title}</div>
                        <div className="text-xs text-gray-400">{pkg.destination}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#351823]/8 text-[#351823]">
                      {pkg.type?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-[#351823]">Rs.{pkg.price?.toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{pkg.duration}d</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${pkg.availabilityCount > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                      {pkg.availabilityCount} left
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(pkg)}
                        className="text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:border-[#351823] hover:text-[#351823] transition-colors font-semibold">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(pkg._id)}
                        className="text-xs border border-red-200 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors font-semibold">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">No packages found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black text-gray-900">{editing ? 'Edit Package' : 'New Package'}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{editing ? 'Update package details' : 'Add a new travel package'}</p>
              </div>
              <button onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors text-lg leading-none">
                &times;
              </button>
            </div>

            <div className="space-y-4">
              {[
                { key: 'title', label: 'Title', placeholder: 'Package title' },
                { key: 'destination', label: 'Destination', placeholder: 'City, Country' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">{label}</label>
                  <input className={inputCls} value={form[key] || ''} onChange={set(key)} placeholder={placeholder} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Description</label>
                <textarea className={`${inputCls} resize-none`} rows={3} value={form.description || ''} onChange={set('description')} placeholder="Package description…" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Type</label>
                <select className={inputCls} value={form.type} onChange={set('type')}>
                  {TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'price', label: 'Price (Rs.)' },
                  { key: 'duration', label: 'Days' },
                  { key: 'availabilityCount', label: 'Spots' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">{label}</label>
                    <input className={inputCls} type="number" min="0" value={form[key] || ''} onChange={set(key)} />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6 pt-5 border-t border-gray-100">
              <button onClick={() => setShowModal(false)}
                className="text-sm border border-gray-200 px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-colors font-semibold text-gray-600">
                Cancel
              </button>
              <button onClick={handleSave}
                className="text-sm bg-[#351823] text-white px-6 py-2.5 rounded-xl hover:bg-[#2a1219] transition-colors font-bold shadow-sm">
                {editing ? 'Save Changes' : 'Create Package'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
