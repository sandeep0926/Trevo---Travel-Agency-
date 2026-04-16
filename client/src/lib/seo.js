/**
 * Trevos SEO helpers
 * Usage: import { pageMeta } from '../lib/seo.js'
 */

const SITE_NAME = 'Trevos'
const BASE_URL  = 'https://www.trevos.in'
const DEFAULT_IMG = `${BASE_URL}/og-default.jpg`
const TWITTER_HANDLE = '@trevos_travel'

/**
 * Build full meta config for a page.
 * @param {Object} opts
 */
export function pageMeta({
  title,
  description,
  path = '/',
  image = DEFAULT_IMG,
  type = 'website',
  noIndex = false,
  schema = null,
} = {}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Luxury Travel Packages & Destinations`
  const url = `${BASE_URL}${path}`

  return { fullTitle, description, url, image, type, noIndex, schema }
}

/** JSON-LD schemas */
export const schemas = {
  organization: {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'Trevos',
    url: BASE_URL,
    logo: `${BASE_URL}/logo.png`,
    description: 'Trevos is a premium luxury travel agency offering handcrafted holiday packages to top destinations worldwide.',
    foundingDate: '2026',
    founder: { '@type': 'Person', name: 'Sandeep Prajapati' },
    address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
    contactPoint: { '@type': 'ContactPoint', telephone: '+91-96646-38831', contactType: 'customer service', availableLanguage: ['English', 'Hindi'] },
    sameAs: [`https://wa.me/919664638831`],
    email: 'hello@trevos.in',
  },

  website: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Trevos',
    url: BASE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${BASE_URL}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  },

  breadcrumb: (items) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${BASE_URL}${item.path}`,
    })),
  }),

  package: (pkg) => ({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pkg.title,
    description: pkg.description || `Luxury travel package to ${pkg.destination}`,
    image: pkg.images?.[0],
    brand: { '@type': 'Brand', name: 'Trevos' },
    offers: {
      '@type': 'Offer',
      price: pkg.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: `${BASE_URL}/packages/${pkg._id}`,
    },
    aggregateRating: pkg.averageRating ? {
      '@type': 'AggregateRating',
      ratingValue: pkg.averageRating,
      reviewCount: pkg.reviewCount || 1,
      bestRating: 5,
    } : undefined,
  }),
}
