const PHONE = '919664638831'

/**
 * Build a professional WhatsApp URL with a context-aware pre-filled message.
 * @param {Object} ctx - context object
 * @param {'general'|'destination'|'package'|'expert'|'cancel'|'terms'|'privacy'|'contact'} ctx.type
 * @param {string} [ctx.name]   - destination or package name
 * @param {string} [ctx.price]  - formatted price string e.g. "₹89,499"
 */
export function waUrl({ type = 'general', name = '', price = '' } = {}) {
  let msg = ''

  switch (type) {
    case 'destination':
      msg = `Hello Trevos Team,\n\nI'm interested in exploring *${name}* and would like to know more about available travel packages, pricing, and itineraries.\n\nCould you please share the details?\n\nThank you.`
      break
    case 'package':
      msg = `Hello Trevos Team,\n\nI'd like to enquire about the *${name}* package${price ? ` (starting from ${price})` : ''}.\n\nPlease share availability, inclusions, and booking details at your earliest convenience.\n\nThank you.`
      break
    case 'expert':
      msg = `Hello Trevos Team,\n\nI'd like to speak with a travel expert to plan my upcoming trip.\n\nCould you please connect me with someone who can help curate a personalised itinerary?\n\nThank you.`
      break
    case 'cancel':
      msg = `Hello Trevos Team,\n\nI need assistance with cancelling or modifying an existing booking.\n\nCould you please guide me through the process?\n\nThank you.`
      break
    case 'terms':
      msg = `Hello Trevos Team,\n\nI have a question regarding your Terms & Conditions and would appreciate some clarification.\n\nThank you.`
      break
    case 'privacy':
      msg = `Hello Trevos Team,\n\nI have a query related to your Privacy Policy and data handling practices.\n\nCould you please assist me?\n\nThank you.`
      break
    case 'contact':
      msg = `Hello Trevos Team,\n\nI'd like to get in touch regarding a travel enquiry.\n\nPlease let me know the best way to proceed.\n\nThank you.`
      break
    default:
      msg = `Hello Trevos Team,\n\nI'm interested in booking a trip and would like to explore available packages and destinations.\n\nCould you please assist me?\n\nThank you.`
  }

  return `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`
}
