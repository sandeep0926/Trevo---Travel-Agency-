import { useNavigate } from 'react-router-dom'
import { waUrl } from '../lib/whatsapp.js'

const POLICY_SECTIONS = [
  {
    number: '01',
    title: 'Cancellation Notice',
    color: 'bg-green-50 border-green-200',
    accent: 'text-green-600',
    items: [
      { tag: 'Full Refund', tagColor: 'bg-green-100 text-green-700', text: 'Cancellations made 30 days or more before the tour departure date will receive a full refund minus the non-refundable booking fee.' },
      { tag: '50% Refund', tagColor: 'bg-amber-100 text-amber-700', text: 'Cancellations made 15–29 days before the departure date will receive a 50% refund, with the non-refundable booking fee deducted.' },
      { tag: 'No Refund', tagColor: 'bg-red-100 text-red-700', text: 'Cancellations made less than 15 days before departure are non-refundable.' },
    ],
  },
  {
    number: '02',
    title: 'Non-Refundable Fees',
    color: 'bg-red-50 border-red-200',
    accent: 'text-red-500',
    items: [
      { tag: 'Note', tagColor: 'bg-red-100 text-red-700', text: 'Booking fees and any deposits paid are non-refundable under all circumstances, regardless of the cancellation date.' },
    ],
  },
  {
    number: '03',
    title: 'How to Cancel',
    color: 'bg-blue-50 border-blue-200',
    accent: 'text-blue-600',
    items: [
      { tag: 'WhatsApp', tagColor: 'bg-green-100 text-green-700', text: 'Message us on WhatsApp at +91 96646 38831 with your booking reference number and reason for cancellation.' },
      { tag: 'Email', tagColor: 'bg-blue-100 text-blue-700', text: 'Send an email to hello@trevo.in with your full name, booking ID, travel dates, and reason for cancellation.' },
    ],
  },
  {
    number: '04',
    title: 'Refund Process',
    color: 'bg-purple-50 border-purple-200',
    accent: 'text-purple-600',
    items: [
      { tag: 'Timeline', tagColor: 'bg-purple-100 text-purple-700', text: 'Refunds will be processed within 7–14 business days from the date of cancellation confirmation.' },
      { tag: 'Method', tagColor: 'bg-gray-100 text-gray-700', text: 'Refunds will be credited back to the original source of payment only. No cash refunds will be issued.' },
    ],
  },
  {
    number: '05',
    title: 'Special Circumstances',
    color: 'bg-amber-50 border-amber-200',
    accent: 'text-amber-600',
    items: [
      { tag: 'Medical', tagColor: 'bg-amber-100 text-amber-700', text: 'In cases of medical emergencies with valid documentation, we will review cancellation requests on a case-by-case basis.' },
      { tag: 'Force Majeure', tagColor: 'bg-gray-100 text-gray-700', text: 'Natural disasters, government travel bans, or other force majeure events will be handled with full flexibility and rescheduling options.' },
      { tag: 'Insurance', tagColor: 'bg-blue-100 text-blue-700', text: 'We strongly recommend purchasing travel insurance to cover unforeseen cancellations and emergencies.' },
    ],
  },
  {
    number: '06',
    title: 'Rescheduling Policy',
    color: 'bg-teal-50 border-teal-200',
    accent: 'text-teal-600',
    items: [
      { tag: 'Free Reschedule', tagColor: 'bg-teal-100 text-teal-700', text: 'One free rescheduling is allowed if requested 30+ days before departure, subject to availability.' },
      { tag: 'Fee Applies', tagColor: 'bg-amber-100 text-amber-700', text: 'Rescheduling requests made within 15–29 days of departure will incur a ₹1,500 per person rescheduling fee.' },
    ],
  },
  {
    number: '07',
    title: 'Policy Updates',
    color: 'bg-gray-50 border-gray-200',
    accent: 'text-gray-600',
    items: [
      { tag: 'Notice', tagColor: 'bg-gray-100 text-gray-700', text: 'Trevos reserves the right to update this cancellation policy at any time. Changes will be communicated via email and updated on this page.' },
      { tag: 'Effective Date', tagColor: 'bg-gray-100 text-gray-700', text: 'This policy is effective as of January 2026 and applies to all bookings made through Trevos.' },
    ],
  },
]

export default function CancellationPolicyPage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white min-h-screen">

      {/* HERO */}
      <section className="relative bg-[#351823] py-16 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, #1b4f72 0%, transparent 50%), radial-gradient(circle at 80% 30%, #0a1f2e 0%, transparent 50%)'
        }} />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-5">
            &#128196; CANCELLATION POLICY
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
            Clear &amp; Fair<br />
            <span className="text-amber-400">Cancellation Terms</span>
          </h1>
          <p className="text-white/60 text-sm leading-relaxed max-w-md mx-auto">
            At Trevos, we understand plans change. Here are our transparent terms so you always know where you stand.
          </p>
        </div>
      </section>

      {/* QUICK SUMMARY CARDS */}
      <section className="bg-gray-50 py-10 px-6 border-b border-gray-100">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { days: '30+ days', label: 'before departure', refund: 'Full Refund', color: 'border-green-200 bg-green-50', badge: 'bg-green-500', icon: '&#10003;' },
            { days: '15–29 days', label: 'before departure', refund: '50% Refund', color: 'border-amber-200 bg-amber-50', badge: 'bg-amber-500', icon: '~' },
            { days: '< 15 days', label: 'before departure', refund: 'No Refund', color: 'border-red-200 bg-red-50', badge: 'bg-red-500', icon: '&#10007;' },
          ].map((c) => (
            <div key={c.days} className={`rounded-2xl border ${c.color} p-5 text-center`}>
              <div className={`w-10 h-10 rounded-full ${c.badge} text-white flex items-center justify-center font-bold text-base mx-auto mb-3`}
                dangerouslySetInnerHTML={{ __html: c.icon }} />
              <div className="text-xl font-black text-gray-900 mb-0.5">{c.days}</div>
              <div className="text-xs text-gray-500 mb-3">{c.label}</div>
              <div className="text-sm font-bold text-gray-800">{c.refund}</div>
            </div>
          ))}
        </div>
      </section>

      {/* POLICY SECTIONS */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {POLICY_SECTIONS.map((s) => (
            <div key={s.number} className={`rounded-2xl border ${s.color} overflow-hidden`}>
              <div className="px-6 py-4 flex items-center gap-3 border-b border-current border-opacity-10">
                <span className={`text-xs font-black ${s.accent} opacity-40`}>{s.number}</span>
                <h2 className={`font-black text-gray-900 text-base`}>{s.title}</h2>
              </div>
              <div className="px-6 py-4 space-y-3">
                {s.items.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className={`${item.tagColor} text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5 whitespace-nowrap`}>
                      {item.tag}
                    </span>
                    <p className="text-gray-600 text-sm leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="bg-[#351823] py-14 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-black text-white mb-3">Have a cancellation request?</h2>
          <p className="text-gray-400 text-sm mb-8 leading-relaxed">
            Reach out to our team directly and we'll handle it as quickly as possible.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={waUrl({ type: 'cancel' })}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3 rounded-full text-sm font-bold text-white bg-green-600 hover:bg-green-700 transition-all hover:-translate-y-0.5 w-full sm:w-auto"
            >
              &#128172; Cancel via WhatsApp
            </a>
            <a
              href="mailto:hello@trevo.in?subject=Cancellation Request"
              className="px-7 py-3 rounded-full text-sm font-bold text-white border border-gray-600 hover:border-gray-400 transition-colors w-full sm:w-auto text-center"
            >
              &#9993; Email Us
            </a>
          </div>
          <p className="text-gray-600 text-xs mt-6">
            Last updated: January 2026 · Effective for all Trevos bookings
          </p>
        </div>
      </section>

    </div>
  )
}
