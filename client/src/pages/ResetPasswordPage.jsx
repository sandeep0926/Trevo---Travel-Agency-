import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api.js'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email) return setError('Email is required.')
    setLoading(true)
    try {
      await api.post('/api/auth/forgot-password', { email })
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-md">
            <span className="text-white font-black text-lg">T</span>
          </div>
          <span className="text-xl font-black">
            <span className="text-red-500">T</span><span className="text-gray-900">revo</span>
          </span>
        </Link>

        <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-8">
          <div className="text-center mb-6">
            <div className="text-5xl mb-4">🔑</div>
            <h1 className="text-2xl font-black text-gray-900 mb-1">Reset Password</h1>
            <p className="text-gray-500 text-sm">Enter your email and we'll send a reset link.</p>
          </div>

          {sent ? (
            <div className="text-center">
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-2xl px-5 py-4 text-sm mb-5">
                <div className="text-2xl mb-2">✅</div>
                Check your inbox for a reset link. It may take a few minutes.
              </div>
              <Link to="/login" className="text-blue-600 font-semibold text-sm hover:underline">
                ← Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm mb-5">
                  <span>⚠️</span> {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="input-modern"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-4 rounded-xl text-sm disabled:opacity-60"
                >
                  {loading ? 'Sending…' : 'Send Reset Link'}
                </button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-5">
                <Link to="/login" className="text-blue-600 font-semibold hover:underline">← Back to Sign In</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
