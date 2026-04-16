import React from 'react'
import { Link } from 'react-router-dom'
import TrevoLogo from './TrevoLogo.jsx'
import { waUrl } from '../lib/whatsapp.js'

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Destinations', to: '/destinations' },
  { label: 'Packages', to: '/packages' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const SERVICES = [
  { label: 'Honeymoon Packages', to: '/search?q=honeymoon' },
  { label: 'Family Tours', to: '/search?q=family' },
  { label: 'Adventure Travel', to: '/search?q=adventure' },
  { label: 'Pilgrimage Tours', to: '/search?q=pilgrimage' },
  { label: 'Solo Travel', to: '/search?q=solo' },
]

const SOCIAL = [
  { icon: '𝕏', label: 'Twitter', href: '#' },
  { icon: 'f', label: 'Facebook', href: '#' },
  { icon: '◉', label: 'Instagram', href: '#' },
  { icon: 'in', label: 'LinkedIn', href: '#' },
]

export default function Footer() {
  return (
    <footer className="bg-[#351823] text-white/70">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <TrevoLogo transparent />
            </Link>
            <p className="text-sm text-white/60 leading-relaxed mb-2 max-w-xs">
              India's most trusted travel agency crafting extraordinary journeys since 2026.
            </p>
            <p className="text-xs text-white/40 mb-5">Founded by Sandeep Prajapati · Ahmedabad, Gujarat</p>
            <div className="flex gap-2">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white/60 hover:bg-white hover:text-[#351823] transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm mb-5">Quick Links</h4>
            <ul className="space-y-3">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-white/60 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-bold text-sm mb-5">Our Services</h4>
            <ul className="space-y-3">
              {SERVICES.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-white/60 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-sm mb-5">Contact</h4>
            <ul className="space-y-3">
              <li>
                <a href="tel:+919664638831" className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-2">
                  <span>&#128222;</span> +91 96646 38831
                </a>
              </li>
              <li>
                <a href="mailto:hello@trevos.in" className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-2">
                  <span>&#9993;</span> hello@trevos.in
                </a>
              </li>
              <li>
                <a href={waUrl({ type: 'general' })} target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-2">
                  <span>&#128172;</span> WhatsApp Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40">
          <span>&#169; 2026 Trevos Travel Pvt Ltd &middot; Founded by Sandeep Prajapati &middot; All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/cancellation-policy" className="hover:text-white transition-colors">Cancellation Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
