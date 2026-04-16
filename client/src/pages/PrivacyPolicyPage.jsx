import { useState } from 'react'
import { waUrl } from '../lib/whatsapp.js'

const SECTIONS = [
  { id: '01', title: 'Information We Collect', items: [
    { tag: 'Personal Info', text: 'Name, email address, phone number, and date of birth when you create an account or make a booking.' },
    { tag: 'Travel Details', text: 'Travel preferences, destination history, passport details (where required), and booking history.' },
    { tag: 'Device Info', text: 'IP address, browser type, device identifiers, and usage data collected automatically when you use our platform.' },
  ]},
  { id: '02', title: 'How We Use Your Information', items: [
    { tag: 'Bookings', text: 'To process and confirm your travel bookings, send itineraries, and provide booking-related support.' },
    { tag: 'Communication', text: 'To send booking confirmations, travel updates, and important service notifications via WhatsApp, email, or SMS.' },
    { tag: 'Personalisation', text: 'To recommend destinations and packages tailored to your travel preferences and history.' },
    { tag: 'Improvement', text: 'To analyse usage patterns and improve our platform, services, and customer experience.' },
  ]},
  { id: '03', title: 'Information Sharing', items: [
    { tag: 'Partners', text: 'We share necessary booking details with hotels, airlines, and tour operators to fulfil your travel arrangements.' },
    { tag: 'No Sale', text: 'We never sell your personal information to third parties for marketing purposes.' },
    { tag: 'Legal', text: 'We may disclose information when required by law, court order, or government authority.' },
  ]},
  { id: '04', title: 'Data Security', items: [
    { tag: 'Encryption', text: 'All data transmitted between your device and our servers is encrypted using industry-standard SSL/TLS protocols.' },
    { tag: 'Access Control', text: 'Access to your personal data is restricted to authorised Trevos staff who need it to provide services.' },
    { tag: 'Passwords', text: 'Passwords are hashed and never stored in plain text. We recommend using a strong, unique password for your account.' },
  ]},
  { id: '05', title: 'Cookies & Tracking', items: [
    { tag: 'Essential', text: 'We use essential cookies to keep you logged in and remember your preferences during your session.' },
    { tag: 'Analytics', text: 'We use analytics cookies to understand how users interact with our platform and improve the experience.' },
    { tag: 'Control', text: 'You can control cookie preferences through your browser settings. Disabling cookies may affect some features.' },
  ]},
  { id: '06', title: 'Your Rights', items: [
    { tag: 'Access', text: 'You have the right to request a copy of the personal data we hold about you at any time.' },
    { tag: 'Correction', text: 'You can update or correct your personal information at any time through your account profile.' },
    { tag: 'Deletion', text: 'You may request deletion of your account and associated data by contacting us at hello@trevos.in.' },
    { tag: 'Opt-Out', text: 'You can opt out of marketing communications at any time by clicking "unsubscribe" or contacting us directly.' },
  ]},
  { id: '07', title: 'Data Retention', items: [
    { tag: 'Active Accounts', text: 'We retain your data for as long as your account is active or as needed to provide services.' },
    { tag: 'After Deletion', text: 'After account deletion, we may retain anonymised data for analytics and legal compliance for up to 2 years.' },
  ]},
  { id: '08', title: 'Policy Updates', items: [
    { tag: 'Notice', text: 'We may update this Privacy Policy from time to time. We will notify you of significant changes via email or a notice on our platform.' },
    { tag: 'Effective Date', text: 'This policy is effective as of January 2026. Continued use of Trevos after changes constitutes acceptance of the updated policy.' },
  ]},
]

const TAG_COLORS = {
  'Personal Info': { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  'Travel Details': { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'Device Info':   { bg: '#faf5ff', text: '#7e22ce', border: '#e9d5ff' },
  'Bookings':      { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa' },
  'Communication': { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  'Personalisation':{ bg: '#fdf4ff', text: '#a21caf', border: '#f5d0fe' },
  'Improvement':   { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'Partners':      { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa' },
  'No Sale':       { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'Legal':         { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  'Encryption':    { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'Access Control':{ bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  'Passwords':     { bg: '#faf5ff', text: '#7e22ce', border: '#e9d5ff' },
  'Essential':     { bg: '#fffbeb', text: '#b45309', border: '#fde68a' },
  'Analytics':     { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  'Control':       { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'Access':        { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
  'Correction':    { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'Deletion':      { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  'Opt-Out':       { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa' },
  'Active Accounts':{ bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' },
  'After Deletion':{ bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' },
  'Notice':        { bg: '#fffbeb', text: '#b45309', border: '#fde68a' },
  'Effective Date':{ bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' },
}

export default function PrivacyPolicyPage() {
  const [active, setActive] = useState('01')

  return (
    <div className="bg-white min-h-screen">

      {/* ── HEADER ── */}
      <section className="border-b border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full mb-5 border" style={{ color: '#351823', borderColor: 'rgba(53,24,35,0.2)', background: 'rgba(53,24,35,0.04)' }}>
            Privacy Policy
          </div>
          <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 900, color: '#1a1a1a', lineHeight: 1.1 }} className="mb-4">
            Your Privacy Matters
          </h1>
          <p className="text-gray-500 text-base max-w-xl leading-relaxed mb-4">
            We are committed to protecting your personal information and being transparent about how we collect, use, and safeguard it.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Last updated: January 2026
            </span>
            <span className="w-px h-3 bg-gray-200" />
            <span>{SECTIONS.length} sections</span>
          </div>
        </div>
      </section>

      {/* ── COMMITMENT BANNER ── */}
      <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <p className="text-emerald-800 text-xs leading-relaxed">
            <span className="font-bold">Our commitment:</span> Trevos collects only the data necessary to provide great travel experiences. We never sell your data and always give you control.
          </p>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex gap-10 items-start">

          {/* Sticky sidebar */}
          <aside className="hidden lg:block w-56 flex-shrink-0 sticky top-24">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.18em] mb-4">Contents</div>
            <nav className="space-y-1">
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#priv-${s.id}`}
                  onClick={() => setActive(s.id)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all"
                  style={{ background: active === s.id ? 'rgba(53,24,35,0.06)' : 'transparent', color: active === s.id ? '#351823' : '#6b7280' }}>
                  <span className="text-[9px] font-black w-4 flex-shrink-0" style={{ color: active === s.id ? '#351823' : '#d1d5db' }}>{s.id}</span>
                  <span className="leading-tight">{s.title}</span>
                </a>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-5">
            {SECTIONS.map((s) => (
              <div key={s.id} id={`priv-${s.id}`} className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 overflow-hidden"
                style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-50">
                  <span className="text-[10px] font-black text-gray-300 w-6 flex-shrink-0">{s.id}</span>
                  <h2 className="font-black text-gray-900 text-sm">{s.title}</h2>
                </div>
                <div className="px-6 py-5 space-y-4">
                  {s.items.map((item, i) => {
                    const c = TAG_COLORS[item.tag] || { bg: '#f9fafb', text: '#374151', border: '#e5e7eb' }
                    return (
                      <div key={i} className="flex items-start gap-3">
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full flex-shrink-0 mt-0.5 whitespace-nowrap border"
                          style={{ background: c.bg, color: c.text, borderColor: c.border }}>
                          {item.tag}
                        </span>
                        <p className="text-gray-500 text-sm leading-relaxed">{item.text}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}

            {/* CTA */}
            <div className="rounded-2xl p-8 text-center mt-8" style={{ background: '#351823' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.4rem', fontWeight: 900 }} className="text-white mb-2">Questions about your data?</h3>
              <p className="text-white/55 text-sm mb-6">Contact our team and we'll respond within 2 business hours.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a href="mailto:hello@trevos.in?subject=Privacy Policy Query"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-sm font-black hover:bg-gray-50 transition-all w-full sm:w-auto justify-center" style={{ color: '#351823' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  Email hello@trevos.in
                </a>
                <a href={waUrl({ type: 'privacy' })} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white border border-white/25 hover:bg-white/10 transition-all w-full sm:w-auto justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp Us
                </a>
              </div>
              <p className="text-white/30 text-xs mt-6">© 2026 Trevos Travel · All rights reserved</p>
            </div>
          </div>

        </div>
      </div>

    </div>
  )
}
