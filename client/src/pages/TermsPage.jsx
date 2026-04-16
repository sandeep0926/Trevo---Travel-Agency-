import { useState } from 'react'
import { waUrl } from '../lib/whatsapp.js'

const SECTIONS = [
  { id: '01', title: "User's Agreement", content: `This agreement incorporates and communicates all applicable terms and conditions for Trevos to offer services to website users. Any individual availing services from Trevos is entitled to read, comprehend, and accept all mentioned terms and conditions. All user rights and liabilities with respect to services provided by Trevos shall be restricted to the scope of this agreement. Trevos, in its sole discretion, reserves the right to prohibit access to all Trevos websites and services at any time without issuing any prior notice.` },
  { id: '02', title: 'Information About Third Parties', content: `Usage of the Account Access service authorises Trevos and our agents to access third-party websites designated by users to retrieve requested information. Trevos and our agents will act as agents for those third-party websites. Users will select a password while creating an account and will be solely responsible for maintaining the confidentiality of that password. If users encounter any unauthorised usage of their account, it is the user's responsibility to immediately notify Trevos.` },
  { id: '03', title: 'Rights for Cancellation', content: `Users are required to provide relevant and valid information while requesting services. Misrepresentation of facts will not be accepted. A default on the user's part will vitiate this agreement and may disentitle the user from all benefits and services previously enjoyed. Trevos reserves the right to take action against users if it discovers that information provided is unauthorised or false, including cancellation of bookings without notice.` },
  { id: '04', title: 'Fees & Payment', content: `Trevos is authorised to charge listing fees and transaction fees based on certain transactions. No prior notice will be issued on alteration of fees. Users will be solely responsible for all allied charges including duties, taxes, fees, and assessments arising from usage of services. In the event of a short charge for listings or transaction fees, Trevos is fully authorised to claim or deduct the balance at its own discretion.` },
  { id: '05', title: 'Usage of Services', content: `Trevos is accountable only for transactions conducted via Trevos. We are not responsible for censoring, screening, or controlling transactions. Users are advised to stay informed about amendments to guidelines and to read and comprehend the same. Trevos users must comply with all applicable laws and regulations related to the usage of services with respect to the jurisdiction relevant to each transaction.` },
  { id: '06', title: 'Proprietary Rights', content: `Trevos provides users with quality content, sounds, clips, images, videos, graphics, advertisements, and information. These materials are protected by copyrights, trademarks, and other applicable intellectual property laws. Users are not permitted to use, copy, transmit, or create derivative works using these protected materials without the absolute consent of the owner.` },
  { id: '07', title: 'Amendment of Terms', content: `Trevos is exclusively authorised to modify or change the terms, conditions, and notices under which the website is offered to clients. Users are advised to review these terms regularly. Continued use of the website following any changes constitutes acceptance of the revised terms.` },
  { id: '08', title: 'Personal & Non-Commercial Use', content: `Trevos.in is intended for personal and non-commercial use only. Users do not have the right to modify, copy, display, transmit, perform, reproduce, publish, or sell any information appearing on the website without prior written approval from the authorised authority.` },
  { id: '09', title: 'Indemnification', content: `By using the services, the user automatically agrees to indemnify, hold, and defend Trevos, our suppliers, partner websites, and micro websites from and against all losses, damages, claims, expenses, and costs asserted against or incurred by Trevos arising from the user's use of the services or violation of these terms.` },
  { id: '10', title: 'Severability', content: `If any provision of this agreement is found to be invalid or unenforceable, that unenforceability will apply only to such provision, while the remaining provisions will continue to be in full effect and force.` },
]

export default function TermsPage() {
  const [active, setActive] = useState('01')

  return (
    <div className="bg-white min-h-screen">

      {/* ── HEADER ── */}
      <section className="border-b border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full mb-5 border" style={{ color: '#351823', borderColor: 'rgba(53,24,35,0.2)', background: 'rgba(53,24,35,0.04)' }}>
            Legal Document
          </div>
          <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 900, color: '#1a1a1a', lineHeight: 1.1 }} className="mb-4">
            Terms &amp; Conditions
          </h1>
          <p className="text-gray-500 text-base max-w-xl leading-relaxed mb-4">
            Please read these terms carefully before using Trevos's services. By accessing our platform, you agree to be bound by these terms.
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

      {/* ── NOTICE BANNER ── */}
      <div className="bg-amber-50 border-b border-amber-100 px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p className="text-amber-800 text-xs leading-relaxed">
            <span className="font-bold">Important:</span> By using Trevos, you acknowledge that you have read, understood, and agree to be bound by these terms.
          </p>
        </div>
      </div>

      {/* ── MAIN: sidebar + content ── */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex gap-10 items-start">

          {/* Sticky sidebar TOC */}
          <aside className="hidden lg:block w-56 flex-shrink-0 sticky top-24">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.18em] mb-4">Contents</div>
            <nav className="space-y-1">
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#term-${s.id}`}
                  onClick={() => setActive(s.id)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group"
                  style={{ background: active === s.id ? 'rgba(53,24,35,0.06)' : 'transparent', color: active === s.id ? '#351823' : '#6b7280' }}>
                  <span className="text-[9px] font-black w-4 flex-shrink-0" style={{ color: active === s.id ? '#351823' : '#d1d5db' }}>{s.id}</span>
                  <span className="leading-tight">{s.title}</span>
                </a>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-6">
            {SECTIONS.map((s) => (
              <div key={s.id} id={`term-${s.id}`} className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 overflow-hidden"
                style={{ boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>
                <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-50">
                  <span className="text-[10px] font-black text-gray-300 w-6 flex-shrink-0">{s.id}</span>
                  <h2 className="font-black text-gray-900 text-sm">{s.title}</h2>
                </div>
                <div className="px-6 py-5">
                  <p className="text-gray-500 text-sm leading-relaxed">{s.content}</p>
                </div>
              </div>
            ))}

            {/* CTA */}
            <div className="rounded-2xl p-8 text-center mt-8" style={{ background: '#351823' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.4rem', fontWeight: 900 }} className="text-white mb-2">Questions about our terms?</h3>
              <p className="text-white/55 text-sm mb-6">Reach out and we'll respond within 2 business hours.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a href={waUrl({ type: 'terms' })} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-sm font-black hover:bg-gray-50 transition-all w-full sm:w-auto justify-center" style={{ color: '#351823' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Chat on WhatsApp
                </a>
                <a href="mailto:hello@trevos.in?subject=Terms and Conditions Query"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white border border-white/25 hover:bg-white/10 transition-all w-full sm:w-auto justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  Email Us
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
