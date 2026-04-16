import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore.js'
import api from '../lib/api.js'
import { getSocket } from '../lib/socket.js'
import TrevoLogo from './TrevoLogo.jsx'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Packages' },
  { to: '/planner', label: 'AI Planner' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [unread, setUnread] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!user) return
    api.get('/api/users/me/notifications?limit=1')
      .then(({ data }) => setUnread(data.unreadCount ?? 0))
      .catch(() => {})
    const socket = getSocket()
    if (!socket) return
    const handler = () => setUnread((n) => n + 1)
    socket.on('notification', handler)
    return () => socket.off('notification', handler)
  }, [user])

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path || location.pathname + location.search === path

  const isAuthPage = ['/login', '/register', '/reset-password'].includes(location.pathname)
  const isHomePage = location.pathname === '/'

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isAuthPage ? 'hidden' :
      isHomePage && !scrolled ? 'bg-transparent' :
      scrolled ? 'bg-[#351823]/95 backdrop-blur-md shadow-md' :
      'bg-[#351823]'
    }`}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <TrevoLogo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive(link.to)
                  ? 'text-white font-semibold bg-white/15'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          {user ? (
            <>
              <Link to="/notifications" className="relative p-2 text-white/75 hover:text-white transition-colors text-lg">
                🔔
                {unread > 0 && (
                  <span className="notif-dot">{unread > 9 ? '9+' : unread}</span>
                )}
              </Link>
              <Link to="/wishlist" className="p-2 text-white/75 hover:text-white transition-colors text-lg">♥</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="px-3 py-1.5 rounded-lg text-xs font-bold text-white border border-white/30 hover:bg-white/10 transition-colors">
                  ⚙️ Admin
                </Link>
              )}
              <Link to="/profile">
                <div className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-sm cursor-pointer border border-white/30">
                  {user.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              </Link>
              <button onClick={handleLogout} className="text-xs text-white/50 hover:text-red-300 transition-colors font-medium">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 rounded-lg text-sm font-medium text-white/80 border border-white/30 hover:border-white hover:text-white transition-all">
                Get in Touch
              </Link>
              <Link to="/register" className="px-5 py-2 rounded-full text-sm font-bold bg-white text-[#351823] hover:bg-gray-100 transition-colors shadow-md">
                Book Now →
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg text-white/80 hover:text-white transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <div className="w-5 h-0.5 bg-current mb-1" />
          <div className="w-5 h-0.5 bg-current mb-1" />
          <div className="w-5 h-0.5 bg-current" />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#351823] border-t border-white/10 shadow-lg">
          <div className="px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="h-px bg-white/10 my-2" />
            {user ? (
              <>
                <Link to="/notifications" className="px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors" onClick={() => setMenuOpen(false)}>
                  🔔 Notifications {unread > 0 && <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{unread}</span>}
                </Link>
                <Link to="/wishlist" className="px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors" onClick={() => setMenuOpen(false)}>♥ Wishlist</Link>
                <Link to="/bookings" className="px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors" onClick={() => setMenuOpen(false)}>📋 My Bookings</Link>
                <Link to="/profile" className="px-4 py-3 rounded-xl text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors" onClick={() => setMenuOpen(false)}>👤 Profile</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="px-4 py-3 rounded-xl text-sm font-medium text-white hover:bg-white/10 transition-colors" onClick={() => setMenuOpen(false)}>⚙️ Admin Panel</Link>
                )}
                <div className="h-px bg-white/10 my-2" />
                <button onClick={handleLogout} className="px-4 py-3 rounded-xl text-sm font-medium text-red-300 hover:bg-white/10 transition-colors text-left">🚪 Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-3 rounded-xl text-sm font-medium text-white/80 border border-white/20 text-center hover:bg-white/10 transition-colors" onClick={() => setMenuOpen(false)}>Get in Touch</Link>
                <Link to="/register" className="px-4 py-3 rounded-full text-sm font-bold bg-white text-[#351823] text-center hover:bg-gray-100 transition-colors" onClick={() => setMenuOpen(false)}>Book Now →</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
