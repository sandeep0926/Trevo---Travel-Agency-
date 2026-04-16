import { useState } from 'react'
import { waUrl } from '../lib/whatsapp.js'
import { useNavigate } from 'react-router-dom'
import { useReveal } from '../lib/useReveal.js'
import SEOHead from '../components/SEOHead.jsx'

const PhoneIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012 .99h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
)
const MailIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
)
const WhatsAppIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
)
const ClockIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
)
const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const ChevronIcon = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

const FAQS = [
  { q: 'How do I book a package?', a: 'Browse our packages, select your preferred one, choose your travel dates and number of travelers, then click "Book This Package". You will be connected to our team via WhatsApp to confirm your booking.' },
  { q: 'Can I customise an existing package?', a: 'Absolutely. Every package can be tailored to your preferences — dates, duration, hotel category, activities, and more. Just reach out via WhatsApp or the contact form.' },
  { q: 'What is the cancellation policy?', a: 'Most packages offer free cancellation up to 30 days before departure. Specific terms vary by package and are clearly stated on each package detail page.' },
  { q: 'Do you offer group discounts?', a: 'Yes, we offer special pricing for groups of 6 or more travelers. Contact our team for a custom group quote.' },
  { q: 'Is travel insurance included?', a: 'Select premium packages include travel insurance. For others, we strongly recommend purchasing insurance and can help you arrange it.' },
]

export default function ContactPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [openFaq, setOpenFaq] = useState(null)
  useReveal()

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const msg = encodeURIComponent(
      `Hi Trevos! I'd like to get in touch.\n\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nSubject: ${form.subject}\n\nMessage: ${form.message}`
    )
    window.open(`https://wa.me/919664638831?text=${msg}`, '_blank')
    setSubmitted(true)
  }

  return (
    <div className="bg-white min-h-screen">
      <SEOHead
        title="Contact Us — Get in Touch with Trevos"
        description="Contact Trevos for luxury travel enquiries, custom itineraries, or booking support. Reach us via WhatsApp, email or phone. Response within 2 hours."
        path="/contact"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact Trevos',
          url: 'https://www.trevos.in/contact',
        }}
      />
      {/* CINEMATIC HERO */}
      <section className="relative h-[70vh] min-h-[480px] flex items-end overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=80"
          alt="Travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#351823] via-[#351823]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#351823]/40 to-transparent" />
        <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-16">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/80 text-[11px] font-bold tracking-[0.15em] uppercase px-4 py-1.5 rounded-full mb-5 reveal">
            Get in Touch
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.05] mb-4 reveal reveal-delay-1">
            Let's Plan<br />
            <span className="text-white/50">Your Journey</span>
          </h1>
          <p className="text-white/60 text-base max-w-md leading-relaxed reveal reveal-delay-2">
            Our travel specialists are ready to craft your perfect escape — reach out and we'll respond within 2 hours.
          </p>
        </div>
      </section>

      {/* CONTACT METHOD CARDS */}
      <section className="bg-white py-14 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">

          <a href="tel:+919664638831"
            className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 reveal reveal-delay-1">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#351823]/5 rounded-full -translate-y-8 translate-x-8 group-hover:scale-150 transition-transform duration-500" />
            <div className="w-12 h-12 rounded-2xl bg-[#351823]/10 flex items-center justify-center text-[#351823] mb-5">
              <PhoneIcon />
            </div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-1">Call Us</div>
            <div className="font-black text-gray-900 text-base mb-1">+91 96646 38831</div>
            <div className="text-gray-400 text-xs">Mon–Sat, 9am–7pm IST</div>
            <div className="mt-5 flex items-center gap-1.5 text-[#351823] text-xs font-bold group-hover:gap-2.5 transition-all">
              Call now <ArrowIcon />
            </div>
          </a>

          <a href="mailto:hello@trevos.in"
            className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 reveal reveal-delay-2">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -translate-y-8 translate-x-8 group-hover:scale-150 transition-transform duration-500" />
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-5">
              <MailIcon />
            </div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-1">Email Us</div>
            <div className="font-black text-gray-900 text-base mb-1">hello@trevos.in</div>
            <div className="text-gray-400 text-xs">Reply within 2 hours</div>
            <div className="mt-5 flex items-center gap-1.5 text-blue-600 text-xs font-bold group-hover:gap-2.5 transition-all">
              Send email <ArrowIcon />
            </div>
          </a>

          <a href={waUrl({ type: 'contact' })} target="_blank" rel="noopener noreferrer"
            className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 reveal reveal-delay-3">
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -translate-y-8 translate-x-8 group-hover:scale-150 transition-transform duration-500" />
            <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 mb-5">
              <WhatsAppIcon />
            </div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-1">WhatsApp</div>
            <div className="font-black text-gray-900 text-base mb-1">Chat Instantly</div>
            <div className="text-gray-400 text-xs">Available 24 / 7</div>
            <div className="mt-5 flex items-center gap-1.5 text-green-600 text-xs font-bold group-hover:gap-2.5 transition-all">
              Open chat <ArrowIcon />
            </div>
          </a>

        </div>
      </section>

      {/* FORM + RIGHT COLUMN */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-12 items-start">

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden reveal-left">
            <div className="bg-[#351823] px-8 py-7">
              <div className="text-white/60 text-[10px] font-bold uppercase tracking-[0.18em] mb-1">Send a Message</div>
              <h2 className="text-white font-black text-2xl leading-snug">We'll get back to you<br />within 2 hours</h2>
            </div>
            <div className="px-8 py-8">
              {submitted ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center text-green-500 mx-auto mb-5">
                    <CheckIcon />
                  </div>
                  <h3 className="font-black text-gray-900 text-xl mb-2">Message Sent!</h3>
                  <p className="text-gray-400 text-sm mb-7 leading-relaxed">Our team will reach out to you shortly via WhatsApp.</p>
                  <button onClick={() => setSubmitted(false)}
                    className="px-7 py-3 rounded-xl bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-colors">
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.12em] block mb-2">Full Name *</label>
                      <input name="name" required value={form.name} onChange={handleChange} placeholder="Your name"
                        className="w-full text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#351823] focus:bg-white focus:ring-2 focus:ring-[#351823]/10 transition-all" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.12em] block mb-2">Phone Number</label>
                      <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210"
                        className="w-full text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#351823] focus:bg-white focus:ring-2 focus:ring-[#351823]/10 transition-all" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.12em] block mb-2">Email Address *</label>
                    <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com"
                      className="w-full text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#351823] focus:bg-white focus:ring-2 focus:ring-[#351823]/10 transition-all" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.12em] block mb-2">Subject</label>
                    <select name="subject" value={form.subject} onChange={handleChange}
                      className="w-full text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#351823] focus:bg-white focus:ring-2 focus:ring-[#351823]/10 transition-all">
                      <option value="">Select a topic...</option>
                      <option>Package Enquiry</option>
                      <option>Custom Itinerary Request</option>
                      <option>Booking Support</option>
                      <option>Cancellation / Refund</option>
                      <option>Group Travel</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.12em] block mb-2">Message *</label>
                    <textarea name="message" required value={form.message} onChange={handleChange}
                      rows={5} placeholder="Tell us about your dream trip, travel dates, budget, or any questions..."
                      className="w-full text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#351823] focus:bg-white focus:ring-2 focus:ring-[#351823]/10 transition-all resize-none" />
                  </div>
                  <button type="submit"
                    className="w-full py-4 rounded-xl bg-[#351823] text-white font-bold text-sm hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 shadow-lg shadow-[#351823]/25 flex items-center justify-center gap-2">
                    <WhatsAppIcon />
                    Send via WhatsApp
                  </button>
                  <p className="text-center text-gray-400 text-xs">Your message will open in WhatsApp for instant delivery.</p>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-5 reveal-right">
            <div>
              <div className="text-[10px] font-bold text-[#351823] uppercase tracking-[0.18em] mb-2">Reach Us</div>
              <h2 className="text-3xl font-black text-gray-900 leading-tight mb-3">We're fully<br />online</h2>
              <p className="text-gray-400 text-sm leading-relaxed">No physical office, no queues. Reach us instantly via WhatsApp, email, or phone.</p>
            </div>
            <div className="space-y-3 pt-2">
              <a href={waUrl({ type: 'contact' })} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all group">
                <div className="w-11 h-11 rounded-xl bg-green-500 flex items-center justify-center text-white flex-shrink-0"><WhatsAppIcon /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-sm">WhatsApp</div>
                  <div className="text-gray-400 text-xs">+91 96646 38831 · 24/7</div>
                </div>
                <div className="text-gray-300 group-hover:text-green-500 transition-colors"><ArrowIcon /></div>
              </a>
              <a href="mailto:hello@trevos.in"
                className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group">
                <div className="w-11 h-11 rounded-xl bg-blue-500 flex items-center justify-center text-white flex-shrink-0"><MailIcon /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-sm">Email</div>
                  <div className="text-gray-400 text-xs">hello@trevos.in · 2hr reply</div>
                </div>
                <div className="text-gray-300 group-hover:text-blue-500 transition-colors"><ArrowIcon /></div>
              </a>
              <a href="tel:+919664638831"
                className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-[#351823]/20 transition-all group">
                <div className="w-11 h-11 rounded-xl bg-[#351823] flex items-center justify-center text-white flex-shrink-0"><PhoneIcon /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-sm">Phone</div>
                  <div className="text-gray-400 text-xs">+91 96646 38831 · Mon–Sat 9–7</div>
                </div>
                <div className="text-gray-300 group-hover:text-[#351823] transition-colors"><ArrowIcon /></div>
              </a>
            </div>
            <div className="rounded-2xl bg-[#351823] p-6 flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0"><ClockIcon /></div>
              <div>
                <div className="text-white/50 text-[10px] uppercase tracking-[0.15em] mb-0.5">Avg. Response Time</div>
                <div className="text-white font-black text-2xl leading-none">Under 2 hrs</div>
                <div className="text-white/40 text-xs mt-1">Mon–Sat, 9am–7pm IST</div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12 reveal">
            <div className="inline-flex items-center gap-2 bg-[#351823]/10 text-[#351823] text-[10px] font-bold tracking-[0.18em] uppercase px-4 py-1.5 rounded-full mb-4">FAQ</div>
            <h2 className="text-4xl font-black text-gray-900">Common Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className={`rounded-2xl border transition-all duration-200 overflow-hidden ${openFaq === i ? 'border-[#351823]/20 shadow-md' : 'border-gray-100 bg-white'}`}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left">
                  <span className={`font-semibold text-sm transition-colors ${openFaq === i ? 'text-[#351823]' : 'text-gray-900'}`}>{faq.q}</span>
                  <span className={`flex-shrink-0 ml-4 transition-colors ${openFaq === i ? 'text-[#351823]' : 'text-gray-400'}`}>
                    <ChevronIcon open={openFaq === i} />
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-gray-500 text-sm leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FULL-BLEED CTA */}
      <section className="relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80" alt="Beach"
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#351823]/80" />
        <div className="relative z-10 py-24 px-6 text-center">
          <div className="max-w-xl mx-auto reveal">
            <div className="text-white/50 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">Start Your Journey</div>
            <h2 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">Ready to explore<br />the world?</h2>
            <p className="text-white/60 text-sm leading-relaxed mb-10">Browse our curated packages or speak with a specialist to build your perfect trip.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => navigate('/packages')}
                className="px-8 py-4 rounded-xl text-sm font-bold text-[#351823] bg-white hover:bg-gray-50 transition-all hover:-translate-y-0.5 shadow-lg w-full sm:w-auto">
                Browse Packages
              </button>
              <a href={waUrl({ type: 'contact' })} target="_blank" rel="noopener noreferrer"
                className="px-8 py-4 rounded-xl text-sm font-bold text-white border border-white/30 hover:bg-white/10 transition-all w-full sm:w-auto text-center">
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
