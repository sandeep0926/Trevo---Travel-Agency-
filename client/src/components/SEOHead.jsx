import { Helmet } from 'react-helmet-async'

/**
 * Drop-in SEO head for any page.
 * Props: title, description, path, image, type, noIndex, schema (object or array)
 */
export default function SEOHead({
  title,
  description = 'Trevos offers premium luxury travel packages to top destinations worldwide. Handcrafted itineraries, expert support, and unforgettable experiences.',
  path = '/',
  image = 'https://www.trevos.in/og-default.jpg',
  type = 'website',
  noIndex = false,
  schema,
}) {
  const SITE = 'Trevos'
  const BASE = 'https://www.trevos.in'
  const fullTitle = title ? `${title} | ${SITE}` : `${SITE} — Luxury Travel Packages & Destinations`
  const url = `${BASE}${path}`

  const schemas = Array.isArray(schema) ? schema : schema ? [schema] : []

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}
      {!noIndex && <meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1" />}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content={SITE} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:site" content="@trevos_travel" />

      {/* JSON-LD schemas */}
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  )
}
