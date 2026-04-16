import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore.js'
import TrevoLogo from '../components/TrevoLogo.jsx'

const PERKS = [
  { icon: '&#10003;', text: 'Free to join, no hidden fees' },
  { icon: '&#127381;', text: '20% off your first booking' },
  { icon: '&#128276;', text: 'Real-time booking updates' },
  { icon: '&#10084;', text: 'Save trips to your wishlist' },
]

export default function RegisterPage() {
  const [form, setForm] = useState({ displayName: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuthStore()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    if (!form.displayName.trim()) return 'Full name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Valid email is required.'
    if (form.password.length < 8) return 'Password must be at least 8 characters.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) return setError(err)
    setLoading(true)
    try {
      await register(form)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden flex-col">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=80"
          alt="Beach"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-[#351823]/20" />

        {/* Top logo */}
        <div className="relative z-10 p-10">
          <Link to="/"><TrevoLogo /></Link>
        </div>

        {/* Center content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-14 pb-16">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold text-white mb-6 w-fit">
            &#127758; Join 500+ happy travelers
          </div>
          <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-5">
            Start your<br />
            <span className="text-amber-300">journey</span><br />
            with Trevos.
          </h2>
          <p className="text-white/70 text-sm leading-relaxed max-w-sm mb-10">
            Create a free account and unlock exclusive deals, personalised itineraries, and 24/7 travel support.
          </p>

          {/* Perks */}
          <div className="space-y-3">
            {PERKS.map((p) => (
              <div key={p.text} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-300/20 border border-amber-300/40 flex items-center justify-center text-amber-300 text-xs flex-shrink-0"
                  dangerouslySetInnerHTML={{ __html: p.icon }}
                />
                <span className="text-white/80 text-sm">{p.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom quote */}
        <div className="relative z-10 mx-10 mb-10 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5">
          <p className="text-white/80 text-sm italic leading-relaxed mb-3">
            "Trevos made our honeymoon absolutely magical. Every detail was perfectly arranged."
          </p>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#351823] flex items-center justify-center text-white text-xs font-bold">P</div>
            <div>
              <div className="text-white text-xs font-semibold">Priya &amp; Rahul Sharma</div>
              <div className="text-white/40 text-[10px]">Maldives Honeymoon</div>
            </div>
            <div className="ml-auto text-amber-400 text-xs">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 bg-white flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <Link to="/" className="mb-8 lg:hidden inline-block">
            <TrevoLogo />
          </Link>

          <h1 className="text-3xl font-black text-gray-900 mb-1">Create account</h1>
          <p className="text-gray-400 text-sm mb-8">
            Already have one?{' '}
            <Link to="/login" className="text-[#351823] font-semibold hover:text-[#351823] transition-colors">
              Sign in →
            </Link>
          </p>

          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm mb-5">
              <span className="flex-shrink-0">&#9888;</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Full Name</label>
              <input
                type="text"
                value={form.displayName}
                onChange={set('displayName')}
                placeholder="Sandeep Prajapati"
                className="w-full text-sm text-gray-800 border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#351823] focus:ring-2 focus:ring-[#351823] transition-all placeholder:text-gray-300"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@example.com"
                className="w-full text-sm text-gray-800 border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#351823] focus:ring-2 focus:ring-[#351823] transition-all placeholder:text-gray-300"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 characters"
                  className="w-full text-sm text-gray-800 border border-gray-200 rounded-xl px-4 py-3.5 pr-12 outline-none focus:border-[#351823] focus:ring-2 focus:ring-[#351823] transition-all placeholder:text-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-semibold transition-colors"
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5 ml-1">Must be at least 8 characters</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white bg-[#351823] hover:bg-[#2a1219] disabled:opacity-60 transition-all hover:-translate-y-0.5 shadow-md shadow-[#351823] mt-2"
            >
              {loading ? 'Creating account…' : 'Create Free Account →'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-gray-400">or sign up with</span>
            </div>
          </div>

          {/* Social */}
          <div className="grid grid-cols-2 gap-3">
            <a href="/api/auth/google" className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all">
              <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Google
            </a>
            <a href="/api/auth/facebook" className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-all">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              Facebook
            </a>
          </div>

          <p className="text-center text-xs text-gray-400 mt-8">
            By creating an account you agree to our{' '}
            <Link to="/terms" className="text-gray-500 hover:text-gray-700 underline">Terms</Link>
            {' '}and{' '}
            <Link to="/privacy-policy" className="text-gray-500 hover:text-gray-700 underline">Privacy Policy</Link>
          </p>
        </div>
      </div>

    </div>
  )
}
