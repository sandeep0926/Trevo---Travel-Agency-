import React, { useEffect, useState } from 'react'
import api from '../lib/api.js'
import useAuthStore from '../store/useAuthStore.js'

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [form, setForm] = useState({ displayName: '', phone: '', preferences: { currency: 'USD', language: 'en' } })
  const [photoFile, setPhotoFile] = useState(null)
  const [photoUrl, setPhotoUrl] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/api/users/me').then(({ data }) => {
      setForm({
        displayName: data.displayName || '',
        phone: data.phone || '',
        preferences: data.preferences || { currency: 'USD', language: 'en' },
      })
      setPhotoUrl(data.photoUrl || '')
    }).catch(() => {})
  }, [])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setPref = (k) => (e) => setForm((f) => ({ ...f, preferences: { ...f.preferences, [k]: e.target.value } }))

  const handleSave = async (e) => {
    e.preventDefault()
    setMsg(''); setError('')
    setLoading(true)
    try {
      const { data } = await api.put('/api/users/me', form)
      setUser(data)
      setMsg('Profile updated successfully.')
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.')
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoUpload = async () => {
    if (!photoFile) return
    const fd = new FormData()
    fd.append('photo', photoFile)
    try {
      const { data } = await api.put('/api/users/me/photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setPhotoUrl(data.photoUrl)
      setMsg('Photo updated.')
    } catch {
      setError('Photo upload failed.')
    }
  }

  const initials = form.displayName?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="hero-mesh text-white py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <p className="text-blue-200 text-sm font-semibold uppercase tracking-widest mb-2">My Account</p>
          <h1 className="text-3xl font-black">Profile Settings</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Avatar card */}
        <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-6 mb-6 flex items-center gap-6">
          <div className="relative flex-shrink-0">
            {photoUrl ? (
              <img src={photoUrl} alt="avatar" className="w-24 h-24 rounded-2xl object-cover shadow-md" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-3xl font-black shadow-md">
                {initials}
              </div>
            )}
            <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center cursor-pointer shadow-md hover:bg-blue-700 transition-colors">
              <span className="text-white text-sm">📷</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhotoFile(e.target.files[0])} />
            </label>
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 text-lg">{form.displayName || 'Your Name'}</h2>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            {photoFile && (
              <button
                onClick={handlePhotoUpload}
                className="mt-2 text-xs btn-primary py-1.5 px-4 rounded-lg"
              >
                Upload Photo
              </button>
            )}
          </div>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-5">Personal Information</h3>

          {msg && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm mb-5">
              <span>✅</span> {msg}
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm mb-5">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Display Name</label>
                <input className="input-modern" value={form.displayName} onChange={set('displayName')} placeholder="Your full name" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Phone</label>
                <input className="input-modern" type="tel" value={form.phone} onChange={set('phone')} placeholder="+1 234 567 8900" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Currency</label>
                <select className="input-modern" value={form.preferences.currency} onChange={setPref('currency')}>
                  <option value="USD">🇺🇸 USD — US Dollar</option>
                  <option value="EUR">🇪🇺 EUR — Euro</option>
                  <option value="GBP">🇬🇧 GBP — British Pound</option>
                  <option value="INR">🇮🇳 INR — Indian Rupee</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Language</label>
                <select className="input-modern" value={form.preferences.language} onChange={setPref('language')}>
                  <option value="en">🇬🇧 English</option>
                  <option value="es">🇪🇸 Spanish</option>
                  <option value="fr">🇫🇷 French</option>
                  <option value="de">🇩🇪 German</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary py-3 px-8 rounded-xl text-sm disabled:opacity-60"
              >
                {loading ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
